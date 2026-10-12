package com.swatmilk.report.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import com.swatmilk.report.data.local.dao.CollectionDao
import com.swatmilk.report.data.local.dao.MemberDao
import com.swatmilk.report.data.local.dao.SyncQueueDao
import com.swatmilk.report.data.local.entity.CollectionEntity
import com.swatmilk.report.data.local.entity.MemberEntity
import com.swatmilk.report.data.local.entity.SyncQueueEntity

@Database(
    entities = [MemberEntity::class, CollectionEntity::class, SyncQueueEntity::class],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun memberDao(): MemberDao
    abstract fun collectionDao(): CollectionDao
    abstract fun syncQueueDao(): SyncQueueDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "swat_milk_room.db"
                ).fallbackToDestructiveMigration().build()
                INSTANCE = instance
                instance
            }
        }
    }
}
