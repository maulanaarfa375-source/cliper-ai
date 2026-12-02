package com.example

import com.example.data.model.TimeFormatUtils
import org.junit.Assert.assertEquals
import org.junit.Test

class ExampleUnitTest {
    @Test
    fun formatTimecodeWithTenths_formatsMinutesSecondsTenths() {
        assertEquals("00:00.0", TimeFormatUtils.formatTimecodeWithTenths(0L))
        assertEquals("00:15.4", TimeFormatUtils.formatTimecodeWithTenths(15_420L))
        assertEquals("02:05.9", TimeFormatUtils.formatTimecodeWithTenths(125_910L))
        assertEquals("1:01:01.2", TimeFormatUtils.formatTimecodeWithTenths(3_661_200L))
    }

    @Test
    fun formatDurationShort_roundsCleanly() {
        assertEquals("00:15", TimeFormatUtils.formatDurationShort(15_000L))
        assertEquals("01:00", TimeFormatUtils.formatDurationShort(59_800L))
    }

    @Test
    fun formatFileSize_formatsKbAndMb() {
        assertEquals("512 KB", TimeFormatUtils.formatFileSize(512L * 1024L))
        assertEquals("2.5 MB", TimeFormatUtils.formatFileSize((2.5 * 1024 * 1024).toLong()))
    }
}
