package com.swatmilk.report.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "collections")
data class CollectionEntity(
    @PrimaryKey(autoGenerate = true) val localId: Long = 0,
    val serverId: Long? = null,
    val centerId: Long,
    val memberId: Long,
    val memberCode: String,
    val memberName: String,
    val collectionDate: String,
    val collectionTime: String,
    val session: String, // morning / evening
    val milkType: String, // cow / buffalo / mixed
    val quantity: Double,
    val fat: Double,
    val snf: Double,
    val clr: Double = 0.0,
    val rate: Double,
    val amount: Double,
    val syncStatus: String = "synced", // synced, pending, failed
    val offlineId: String? = null,
    val operatorName: String? = null,
    val createdAt: Long = System.currentTimeMillis()
)
