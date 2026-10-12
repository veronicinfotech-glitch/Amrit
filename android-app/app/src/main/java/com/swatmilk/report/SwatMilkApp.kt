package com.swatmilk.report

import android.app.Application
import com.swatmilk.report.data.local.AppDatabase
import com.swatmilk.report.data.remote.NetworkClient

class SwatMilkApp : Application() {
    val database: AppDatabase by lazy { AppDatabase.getDatabase(this) }
    
    override fun onCreate() {
        super.onCreate()
        instance = this
        NetworkClient.init(this)
    }

    companion object {
        lateinit var instance: SwatMilkApp
            private set
    }
}
