package com.swatmilk.report.data.repository

import com.google.gson.Gson
import com.swatmilk.report.data.local.AppDatabase
import com.swatmilk.report.data.local.entity.CollectionEntity
import com.swatmilk.report.data.local.entity.MemberEntity
import com.swatmilk.report.data.local.entity.SyncQueueEntity
import com.swatmilk.report.data.remote.NetworkClient
import com.swatmilk.report.data.remote.models.BatchSyncRequest
import com.swatmilk.report.data.remote.models.CollectionCreateRequest
import com.swatmilk.report.data.remote.models.RateCalculateRequest
import com.swatmilk.report.data.remote.models.RateCalculateResponse
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.withContext
import java.util.UUID

class MilkRepository(private val db: AppDatabase) {
    private val memberDao = db.memberDao()
    private val collectionDao = db.collectionDao()
    private val syncQueueDao = db.syncQueueDao()
    private val gson = Gson()

    fun observeMembers(centerId: Long): Flow<List<MemberEntity>> = memberDao.getAllMembers(centerId)
    fun observeCollections(centerId: Long): Flow<List<CollectionEntity>> = collectionDao.getAllCollections(centerId)

    suspend fun refreshMembers(centerId: Long): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val response = NetworkClient.apiService.getMembers()
            if (response.isSuccessful && response.body()?.success == true) {
                val dtoList = response.body()?.members ?: emptyList()
                val entities = dtoList.map { dto ->
                    MemberEntity(
                        id = dto.id,
                        centerId = dto.centerId,
                        memberCode = dto.memberCode,
                        fullName = dto.fullName,
                        fatherName = dto.fatherName,
                        mobile = dto.mobile,
                        altMobile = dto.altMobile,
                        village = dto.village,
                        bankName = dto.bankName,
                        bankAccountNo = dto.bankAccountNo,
                        ifscCode = dto.ifscCode,
                        status = dto.status,
                        defaultMilkType = dto.defaultMilkType ?: "cow",
                        pendingBalance = dto.pendingBalance ?: 0.0
                    )
                }
                memberDao.insertMembers(entities)
                Result.success(Unit)
            } else {
                Result.failure(Exception(response.message()))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun calculateLiveRate(milkType: String, fat: Double, snf: Double?, clr: Double?, qty: Double): Result<RateCalculateResponse> = withContext(Dispatchers.IO) {
        try {
            val res = NetworkClient.apiService.calculateLiveRate(RateCalculateRequest(milkType, fat, snf, clr, qty))
            if (res.isSuccessful && res.body()?.success == true) {
                Result.success(res.body()!!)
            } else {
                // Fallback offline rate calculation
                val fallbackRate = if (milkType == "cow") 42.0 + (fat - 4.0) * 6.0 else 68.0 + (fat - 6.5) * 8.0
                val amount = Math.round(qty * fallbackRate * 100.0) / 100.0
                Result.success(RateCalculateResponse(true, fat, snf ?: 8.5, fallbackRate, qty, amount, "Offline Slab Estimate"))
            }
        } catch (e: Exception) {
            val fallbackRate = if (milkType == "cow") 42.0 + (fat - 4.0) * 6.0 else 68.0 + (fat - 6.5) * 8.0
            val amount = Math.round(qty * fallbackRate * 100.0) / 100.0
            Result.success(RateCalculateResponse(true, fat, snf ?: 8.5, fallbackRate, qty, amount, "Offline Fallback"))
        }
    }

    suspend fun recordMilkCollection(
        centerId: Long,
        member: MemberEntity,
        date: String,
        time: String,
        session: String,
        milkType: String,
        quantity: Double,
        fat: Double,
        snf: Double,
        clr: Double,
        rate: Double,
        amount: Double,
        operatorName: String
    ): Result<CollectionEntity> = withContext(Dispatchers.IO) {
        val offlineId = "OFF-${UUID.randomUUID()}"
        
        // 1. Save to local Room database immediately for fast, reliable offline operation
        val localRecord = CollectionEntity(
            centerId = centerId,
            memberId = member.id,
            memberCode = member.memberCode,
            memberName = member.fullName,
            collectionDate = date,
            collectionTime = time,
            session = session,
            milkType = milkType,
            quantity = quantity,
            fat = fat,
            snf = snf,
            clr = clr,
            rate = rate,
            amount = amount,
            syncStatus = "pending",
            offlineId = offlineId,
            operatorName = operatorName
        )
        val localId = collectionDao.insertCollection(localRecord)

        // 2. Try online sync immediately
        val req = CollectionCreateRequest(
            memberId = member.id,
            memberCode = member.memberCode,
            collectionDate = date,
            collectionTime = time,
            session = session,
            milkType = milkType,
            quantity = quantity,
            fat = fat,
            snf = snf,
            clr = clr,
            offlineId = offlineId
        )

        try {
            val response = NetworkClient.apiService.createCollection(req)
            if (response.isSuccessful && response.body()?.success == true) {
                val serverDto = response.body()?.data
                val serverId = serverDto?.id ?: localId
                collectionDao.markSynced(offlineId, serverId)
                return@withContext Result.success(localRecord.copy(localId = localId, serverId = serverId, syncStatus = "synced"))
            }
        } catch (e: Exception) {
            // Failed to sync online right now; queue for offline sync
            syncQueueDao.enqueue(
                SyncQueueEntity(
                    offlineId = offlineId,
                    payloadJson = gson.toJson(req),
                    action = "CREATE_COLLECTION"
                )
            )
        }

        Result.success(localRecord.copy(localId = localId, syncStatus = "pending"))
    }

    suspend fun syncPendingQueue(): Result<Int> = withContext(Dispatchers.IO) {
        try {
            val pendingItems = syncQueueDao.getPendingItems()
            if (pendingItems.isEmpty()) return@withContext Result.success(0)

            val requests = pendingItems.map { item ->
                gson.fromJson(item.payloadJson, CollectionCreateRequest::class.java)
            }

            val response = NetworkClient.apiService.batchSync(BatchSyncRequest(requests))
            if (response.isSuccessful && response.body()?.success == true) {
                val summary = response.body()!!.summary
                for (item in pendingItems) {
                    syncQueueDao.remove(item.offlineId)
                    collectionDao.markSynced(item.offlineId, 0)
                }
                Result.success(summary.synced)
            } else {
                Result.failure(Exception("Sync failed"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
