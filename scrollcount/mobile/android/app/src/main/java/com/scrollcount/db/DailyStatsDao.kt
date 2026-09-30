package com.scrollcount.db

import androidx.room.*

@Dao
interface DailyStatsDao {

    @Query("SELECT * FROM daily_stats WHERE date = :date")
    suspend fun getStatsForDate(date: String): List<DailyStatsEntity>

    @Query("SELECT * FROM daily_stats WHERE app_name = :appName AND date = :date LIMIT 1")
    suspend fun getStat(appName: String, date: String): DailyStatsEntity?

    @Query("SELECT * FROM daily_stats WHERE date BETWEEN :fromDate AND :toDate ORDER BY date ASC")
    suspend fun getStatsRange(fromDate: String, toDate: String): List<DailyStatsEntity>

    @Query("SELECT * FROM daily_stats WHERE synced = 0")
    suspend fun getUnsyncedStats(): List<DailyStatsEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(stat: DailyStatsEntity): Long

    @Query("UPDATE daily_stats SET synced = 1 WHERE date IN (:dates)")
    suspend fun markStatsSynced(dates: List<String>)

    @Query("""
        UPDATE daily_stats 
        SET reels_count = reels_count + :increment, synced = 0 
        WHERE app_name = :appName AND date = :date
    """)
    suspend fun incrementReelCount(appName: String, date: String, increment: Int = 1): Int

    @Query("""
        UPDATE daily_stats 
        SET seconds_spent = :seconds, synced = 0 
        WHERE app_name = :appName AND date = :date
    """)
    suspend fun updateSecondsSpent(appName: String, date: String, seconds: Int): Int

    @Query("DELETE FROM daily_stats")
    suspend fun clearAll()
}
