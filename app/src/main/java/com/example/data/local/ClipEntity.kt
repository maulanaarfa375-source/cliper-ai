package com.example.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "clips")
data class ClipEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0L,
    val title: String,
    val fileUri: String,
    val thumbnailPath: String?,
    val startMs: Long,
    val endMs: Long,
    val durationMs: Long,
    val width: Int,
    val height: Int,
    val aspectRatioLabel: String,
    val isMuted: Boolean,
    val rotationDegrees: Int,
    val fileSizeBytes: Long,
    val createdAtMillis: Long = System.currentTimeMillis()
)
