package com.swatmilk.report.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "members")
data class MemberEntity(
    @PrimaryKey val id: Long,
    val centerId: Long,
    val memberCode: String,
    val fullName: String,
    val fatherName: String?,
    val mobile: String,
    val altMobile: String?,
    val village: String?,
    val bankName: String?,
    val bankAccountNo: String?,
    val ifscCode: String?,
    val status: String = "active",
    val defaultMilkType: String = "cow",
    val pendingBalance: Double = 0.0,
    val lastSyncedAt: Long = System.currentTimeMillis()
)
