package com.scrollcount.counter

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.scrollcount.db.AppDatabase
import org.json.JSONArray
import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

class SyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        val prefs = applicationContext.getSharedPreferences("scrollcount_prefs", Context.MODE_PRIVATE)
        val token = prefs.getString("access_token", null)
        val baseUrl = prefs.getString("api_base_url", "http://10.0.2.2:8080/api")

        if (token.isNullOrEmpty()) {
            // User not logged in, skip sync
            return Result.success()
        }

        val db = AppDatabase.getDatabase(applicationContext)
        val dao = db.dailyStatsDao()
        val unsynced = dao.getUnsyncedStats()

        if (unsynced.isEmpty()) {
            return Result.success()
        }

        return try {
            val statsArray = JSONArray()
            val syncedDates = mutableListOf<String>()

            for (stat in unsynced) {
                val obj = JSONObject().apply {
                    put("appName", stat.appName)
                    put("statDate", stat.date)
                    put("reelsCount", stat.reelsCount)
                    put("secondsSpent", stat.secondsSpent)
                }
                statsArray.put(obj)
                syncedDates.add(stat.date)
            }

            val payload = JSONObject().apply {
                put("stats", statsArray)
            }

            val url = URL("$baseUrl/stats/sync")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Authorization", "Bearer $token")
                doOutput = true
                connectTimeout = 10000
                readTimeout = 10000
            }

            OutputStreamWriter(conn.outputStream).use { writer ->
                writer.write(payload.toString())
                writer.flush()
            }

            val responseCode = conn.responseCode
            conn.disconnect()

            if (responseCode in 200..299) {
                dao.markStatsSynced(syncedDates)
                Result.success()
            } else {
                Result.retry()
            }
        } catch (e: Exception) {
            Result.retry()
        }
    }
}
