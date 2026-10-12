package com.swatmilk.report.data.local.dao

import androidx.room.*
import com.swatmilk.report.data.local.entity.SyncQueueEntity

@Dao
interface SyncQueueDao {
    @Query("SELECT * FROM sync_queue WHERE status = 'pending' ORDER BY queueId ASC")
    suspend fun getPendingItems(): List<SyncQueueEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun enqueue(item: SyncQueueEntity): Long

    @Query("DELETE FROM sync_queue WHERE offlineId = :offlineId")
    suspend fun remove(offlineId: String)

    @Query("UPDATE sync_queue SET status = :status, attemptCount = attemptCount + 1, lastError = :error WHERE queueId = :queueId")
    suspend fun updateStatus(queueId: Long, status: String, error: String?)

    @Query("SELECT COUNT(*) FROM sync_queue WHERE status = 'pending'")
    suspend fun getPendingCount(): Int
}
