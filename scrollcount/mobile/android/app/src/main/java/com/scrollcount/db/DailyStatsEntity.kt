package com.scrollcount.db

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "daily_stats",
    indices = [
        Index(value = ["app_name", "date"], unique = true),
        Index(value = ["synced"])
    ]
)
data class DailyStatsEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,

    @ColumnInfo(name = "app_name")
    val appName: String,

    @ColumnInfo(name = "date")
    val date: String, // YYYY-MM-DD

    @ColumnInfo(name = "reels_count")
    val reelsCount: Int,

    @ColumnInfo(name = "seconds_spent")
    val secondsSpent: Int,

    @ColumnInfo(name = "synced")
    val synced: Boolean = false
)
