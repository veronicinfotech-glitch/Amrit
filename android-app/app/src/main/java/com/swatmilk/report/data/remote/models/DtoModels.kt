package com.swatmilk.report.data.remote.models

import com.google.gson.annotations.SerializedName

data class ApiResponse<T>(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String?,
    @SerializedName("token") val token: String?,
    @SerializedName("user") val user: UserDto?,
    @SerializedName("data") val data: T?
)

data class LoginRequest(
    @SerializedName("username") val username: String,
    @SerializedName("password") val password: String
)

data class LoginResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("message") val message: String?,
    @SerializedName("token") val token: String?,
    @SerializedName("user") val user: UserDto?
)

data class UserDto(
    @SerializedName("id") val id: Long,
    @SerializedName("username") val username: String,
    @SerializedName("email") val email: String,
    @SerializedName("full_name") val fullName: String,
    @SerializedName("role") val role: String,
    @SerializedName("mobile") val mobile: String?,
    @SerializedName("center_id") val centerId: Long?,
    @SerializedName("center_name") val centerName: String?,
    @SerializedName("center_code") val centerCode: String?,
    @SerializedName("member_id") val memberId: Long?
)

data class MemberDto(
    @SerializedName("id") val id: Long,
    @SerializedName("center_id") val centerId: Long,
    @SerializedName("member_code") val memberCode: String,
    @SerializedName("full_name") val fullName: String,
    @SerializedName("father_name") val fatherName: String?,
    @SerializedName("mobile") val mobile: String,
    @SerializedName("alt_mobile") val altMobile: String?,
    @SerializedName("village") val village: String?,
    @SerializedName("bank_name") val bankName: String?,
    @SerializedName("bank_account_no") val bankAccountNo: String?,
    @SerializedName("ifsc_code") val ifscCode: String?,
    @SerializedName("status") val status: String,
    @SerializedName("default_milk_type") val defaultMilkType: String?,
    @SerializedName("total_litres") val totalLitres: Double?,
    @SerializedName("total_earnings") val totalEarnings: Double?,
    @SerializedName("total_paid") val totalPaid: Double?,
    @SerializedName("pending_balance") val pendingBalance: Double?
)

data class MembersResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("count") val count: Int,
    @SerializedName("total") val total: Int,
    @SerializedName("members") val members: List<MemberDto>
)

data class CollectionDto(
    @SerializedName("id") val id: Long,
    @SerializedName("center_id") val centerId: Long,
    @SerializedName("member_id") val memberId: Long,
    @SerializedName("member_code") val memberCode: String,
    @SerializedName("member_name") val memberName: String?,
    @SerializedName("collection_date") val collectionDate: String,
    @SerializedName("collection_time") val collectionTime: String,
    @SerializedName("session") val session: String,
    @SerializedName("milk_type") val milkType: String,
    @SerializedName("quantity") val quantity: Double,
    @SerializedName("fat") val fat: Double,
    @SerializedName("snf") val snf: Double,
    @SerializedName("clr") val clr: Double?,
    @SerializedName("rate") val rate: Double,
    @SerializedName("amount") val amount: Double,
    @SerializedName("operator_name") val operatorName: String?,
    @SerializedName("sync_status") val syncStatus: String?,
    @SerializedName("offline_id") val offlineId: String?
)

data class CollectionCreateRequest(
    @SerializedName("member_id") val memberId: Long? = null,
    @SerializedName("member_code") val memberCode: String? = null,
    @SerializedName("collection_date") val collectionDate: String,
    @SerializedName("collection_time") val collectionTime: String,
    @SerializedName("session") val session: String,
    @SerializedName("milk_type") val milkType: String,
    @SerializedName("quantity") val quantity: Double,
    @SerializedName("fat") val fat: Double,
    @SerializedName("snf") val snf: Double,
    @SerializedName("clr") val clr: Double = 0.0,
    @SerializedName("manual_rate") val manualRate: Double? = null,
    @SerializedName("offline_id") val offlineId: String? = null,
    @SerializedName("notes") val notes: String? = null
)

data class RateCalculateRequest(
    @SerializedName("milk_type") val milkType: String,
    @SerializedName("fat") val fat: Double,
    @SerializedName("snf") val snf: Double? = null,
    @SerializedName("clr") val clr: Double? = null,
    @SerializedName("quantity") val quantity: Double = 1.0
)

data class RateCalculateResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("fat") val fat: Double,
    @SerializedName("snf") val snf: Double,
    @SerializedName("rate") val rate: Double,
    @SerializedName("quantity") val quantity: Double,
    @SerializedName("amount") val amount: Double,
    @SerializedName("rate_chart_name") val rateChartName: String?
)

data class DashboardStatsResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("stats") val stats: DashboardStatsData
)

data class DashboardStatsData(
    @SerializedName("members") val members: MemberStats,
    @SerializedName("today") val today: TodayStats,
    @SerializedName("month") val month: MonthStats,
    @SerializedName("pending_balance") val pendingBalance: Double,
    @SerializedName("seven_day_trend") val sevenDayTrend: List<DayTrendItem>?,
    @SerializedName("recent_collections") val recentCollections: List<CollectionDto>?
)

data class MemberStats(
    @SerializedName("total_members") val totalMembers: Int,
    @SerializedName("active_members") val activeMembers: Int
)

data class TodayStats(
    @SerializedName("today_qty") val todayQty: Double,
    @SerializedName("today_amount") val todayAmount: Double,
    @SerializedName("today_avg_fat") val todayAvgFat: Double,
    @SerializedName("today_avg_snf") val todayAvgSnf: Double,
    @SerializedName("morning_qty") val morningQty: Double,
    @SerializedName("evening_qty") val eveningQty: Double,
    @SerializedName("today_entries") val todayEntries: Int
)

data class MonthStats(
    @SerializedName("month_qty") val monthQty: Double,
    @SerializedName("month_amount") val monthAmount: Double,
    @SerializedName("month_avg_fat") val monthAvgFat: Double,
    @SerializedName("month_avg_snf") val monthAvgSnf: Double,
    @SerializedName("month_entries") val monthEntries: Int
)

data class DayTrendItem(
    @SerializedName("date") val date: String,
    @SerializedName("total_qty") val totalQty: Double,
    @SerializedName("total_amount") val totalAmount: Double,
    @SerializedName("morning_qty") val morningQty: Double,
    @SerializedName("evening_qty") val eveningQty: Double
)

data class BatchSyncRequest(
    @SerializedName("items") val items: List<CollectionCreateRequest>
)

data class BatchSyncResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("summary") val summary: SyncSummary
)

data class SyncSummary(
    @SerializedName("total") val total: Int,
    @SerializedName("synced") val synced: Int,
    @SerializedName("duplicates") val duplicates: Int,
    @SerializedName("failed") val failed: Int
)
