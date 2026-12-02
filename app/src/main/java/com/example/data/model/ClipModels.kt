package com.example.data.model

import android.net.Uri
import com.example.data.local.ClipEntity
import java.util.Locale

data class VideoMetadata(
    val uri: Uri,
    val title: String,
    val durationMs: Long,
    val width: Int,
    val height: Int,
    val rotationDegrees: Int
)

enum class AspectRatioOption(
    val id: String,
    val label: String,
    val ratio: Float?
) {
    ORIGINAL("original", "Asli", null),
    PORTRAIT_9_16("9_16", "9:16", 9f / 16f),
    SQUARE_1_1("1_1", "1:1", 1f),
    PORTRAIT_4_5("4_5", "4:5", 4f / 5f),
    LANDSCAPE_16_9("16_9", "16:9", 16f / 9f)
}

enum class DurationPreset(
    val label: String,
    val durationMs: Long?
) {
    CUSTOM("Bebas", null),
    SEC_15("15d", 15_000L),
    SEC_30("30d", 30_000L),
    SEC_60("60d", 60_000L)
}

sealed interface ExportState {
    data object Idle : ExportState
    data class Exporting(val progressPercent: Int) : ExportState
    data class Success(val clip: ClipEntity) : ExportState
    data class Error(val message: String) : ExportState
}

object TimeFormatUtils {
    fun formatTimecodeWithTenths(ms: Long): String {
        val safeMs = ms.coerceAtLeast(0L)
        val totalSeconds = safeMs / 1000L
        val tenths = (safeMs % 1000L) / 100L
        val minutes = (totalSeconds % 3600L) / 60L
        val seconds = totalSeconds % 60L
        val hours = totalSeconds / 3600L
        return if (hours > 0) {
            String.format(Locale.US, "%d:%02d:%02d.%d", hours, minutes, seconds, tenths)
        } else {
            String.format(Locale.US, "%02d:%02d.%d", minutes, seconds, tenths)
        }
    }

    fun formatDurationShort(ms: Long): String {
        val safeMs = ms.coerceAtLeast(0L)
        val totalSeconds = (safeMs + 500L) / 1000L
        val minutes = (totalSeconds % 3600L) / 60L
        val seconds = totalSeconds % 60L
        val hours = totalSeconds / 3600L
        return if (hours > 0) {
            String.format(Locale.US, "%d:%02d:%02d", hours, minutes, seconds)
        } else {
            String.format(Locale.US, "%02d:%02d", minutes, seconds)
        }
    }

    fun formatFileSize(bytes: Long): String {
        if (bytes <= 0L) return "0 KB"
        val kb = bytes / 1024.0
        val mb = kb / 1024.0
        return if (mb >= 1.0) {
            String.format(Locale.US, "%.1f MB", mb)
        } else {
            String.format(Locale.US, "%.0f KB", kb.coerceAtLeast(1.0))
        }
    }
}
