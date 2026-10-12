package com.swatmilk.report.data.remote

import com.swatmilk.report.data.remote.models.*
import okhttp3.ResponseBody
import retrofit2.Response
import retrofit2.http.*

interface SwatMilkApiService {
    @POST("api/auth/login")
    suspend fun login(@Body request: LoginRequest): Response<LoginResponse>

    @GET("api/auth/me")
    suspend fun getCurrentUser(): Response<ApiResponse<UserDto>>

    @GET("api/dashboard/stats")
    suspend fun getDashboardStats(): Response<DashboardStatsResponse>

    @GET("api/members")
    suspend fun getMembers(
        @Query("search") search: String? = null,
        @Query("status") status: String? = "active"
    ): Response<MembersResponse>

    @POST("api/members")
    suspend fun createMember(@Body member: MemberDto): Response<ApiResponse<MemberDto>>

    @GET("api/collections")
    suspend fun getCollections(
        @Query("date") date: String? = null,
        @Query("session") session: String? = null,
        @Query("member_id") memberId: Long? = null
    ): Response<ApiResponse<List<CollectionDto>>>

    @POST("api/collections")
    suspend fun createCollection(@Body request: CollectionCreateRequest): Response<ApiResponse<CollectionDto>>

    @POST("api/collections/calculate-rate")
    suspend fun calculateLiveRate(@Body request: RateCalculateRequest): Response<RateCalculateResponse>

    @POST("api/sync/batch")
    suspend fun batchSync(@Body request: BatchSyncRequest): Response<BatchSyncResponse>

    @GET("api/collections/{id}/receipt.pdf")
    @Streaming
    suspend fun downloadReceiptPdf(@Path("id") id: Long): Response<ResponseBody>

    @GET("api/settlements/member/{memberId}/statement.pdf")
    @Streaming
    suspend fun downloadStatementPdf(
        @Path("memberId") memberId: Long,
        @Query("start_date") startDate: String,
        @Query("end_date") endDate: String
    ): Response<ResponseBody>
}
