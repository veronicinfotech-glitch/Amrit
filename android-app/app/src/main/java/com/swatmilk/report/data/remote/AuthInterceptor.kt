package com.swatmilk.report.data.remote

import android.content.Context
import android.content.SharedPreferences
import okhttp3.Interceptor
import okhttp3.Response

class AuthInterceptor(private val context: Context) : Interceptor {
    private val prefs: SharedPreferences by lazy {
        context.getSharedPreferences("swat_milk_prefs", Context.MODE_PRIVATE)
    }

    override fun intercept(chain: Interceptor.Chain): Response {
        val original = chain.request()
        val token = prefs.getString("jwt_token", null)
        val centerId = prefs.getLong("center_id", 1L)

        val requestBuilder = original.newBuilder()
        if (!token.isNullOrEmpty()) {
            requestBuilder.header("Authorization", "Bearer $token")
        }
        requestBuilder.header("x-center-id", centerId.toString())
        requestBuilder.header("Accept", "application/json")

        return chain.proceed(requestBuilder.build())
    }
}
