package com.swatmilk.report.data.repository

import android.content.Context
import android.content.SharedPreferences
import com.swatmilk.report.data.remote.NetworkClient
import com.swatmilk.report.data.remote.models.LoginRequest
import com.swatmilk.report.data.remote.models.UserDto
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class AuthRepository(private val context: Context) {
    private val prefs: SharedPreferences = context.getSharedPreferences("swat_milk_prefs", Context.MODE_PRIVATE)

    suspend fun login(username: String, password: String): Result<UserDto> = withContext(Dispatchers.IO) {
        try {
            val response = NetworkClient.apiService.login(LoginRequest(username, password))
            if (response.isSuccessful && response.body()?.success == true) {
                val body = response.body()!!
                val token = body.token ?: ""
                val user = body.user!!
                
                prefs.edit()
                    .putString("jwt_token", token)
                    .putLong("user_id", user.id)
                    .putString("username", user.username)
                    .putString("full_name", user.fullName)
                    .putString("role", user.role)
                    .putLong("center_id", user.centerId ?: 1L)
                    .putString("center_name", user.centerName ?: "Swat Milk Center")
                    .apply()

                Result.success(user)
            } else {
                val err = response.errorBody()?.string() ?: response.body()?.message ?: "Login failed"
                Result.failure(Exception(err))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun isLoggedIn(): Boolean {
        return !prefs.getString("jwt_token", null).isNullOrEmpty()
    }

    fun getUserRole(): String {
        return prefs.getString("role", "operator") ?: "operator"
    }

    fun getUserFullName(): String {
        return prefs.getString("full_name", "User") ?: "User"
    }

    fun getCenterName(): String {
        return prefs.getString("center_name", "Swat Dairy") ?: "Swat Dairy"
    }

    fun getCenterId(): Long {
        return prefs.getLong("center_id", 1L)
    }

    fun logout() {
        prefs.edit().clear().apply()
    }
}
