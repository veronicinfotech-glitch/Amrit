package com.swatmilk.report.data.local.dao

import androidx.room.*
import com.swatmilk.report.data.local.entity.CollectionEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface CollectionDao {
    @Query("SELECT * FROM collections WHERE centerId = :centerId ORDER BY collectionDate DESC, localId DESC")
    fun getAllCollections(centerId: Long): Flow<List<CollectionEntity>>

    @Query("SELECT * FROM collections WHERE centerId = :centerId AND collectionDate = :date ORDER BY localId DESC")
    suspend fun getCollectionsByDate(centerId: Long, date: String): List<CollectionEntity>

    @Query("SELECT * FROM collections WHERE syncStatus = 'pending'")
    suspend fun getPendingSyncCollections(): List<CollectionEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCollection(collection: CollectionEntity): Long

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCollections(collections: List<CollectionEntity>)

    @Query("UPDATE collections SET syncStatus = 'synced', serverId = :serverId WHERE offlineId = :offlineId")
    suspend fun markSynced(offlineId: String, serverId: Long)

    @Query("UPDATE collections SET syncStatus = 'failed' WHERE offlineId = :offlineId")
    suspend fun markFailed(offlineId: String)
}
