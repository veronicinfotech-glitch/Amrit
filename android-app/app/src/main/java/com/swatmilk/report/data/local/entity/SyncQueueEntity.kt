package com.swatmilk.report.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "sync_queue")
data class SyncQueueEntity(
    @PrimaryKey(autoGenerate = true) val queueId: Long = 0,
    val offlineId: String,
    val payloadJson: String,
    val action: String = "CREATE_COLLECTION",
    val attemptCount: Int = 0,
    val lastError: String? = null,
    val status: String = "pending", // pending, processing, failed
    val createdAt: Long = System.currentTimeMillis()
)
