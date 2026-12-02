package com.example.ui.components

import android.graphics.Bitmap
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import com.example.ui.theme.ElectricCoral
import com.example.ui.theme.StudioMint
import com.example.ui.theme.StudioSlate
import com.example.ui.theme.StudioSlateBright
import kotlin.math.abs
import kotlin.math.roundToInt

private enum class DragTarget {
    NONE,
    START_HANDLE,
    END_HANDLE,
    PLAYHEAD
}

@Composable
fun TrimTimeline(
    durationMs: Long,
    startMs: Long,
    endMs: Long,
    currentPositionMs: Long,
    frames: List<Bitmap>,
    onStartChange: (Long) -> Unit,
    onEndChange: (Long) -> Unit,
    onSeek: (Long) -> Unit,
    modifier: Modifier = Modifier
) {
    val safeDuration = durationMs.coerceAtLeast(1000L)
    val latestDuration by rememberUpdatedState(safeDuration)
    val latestStart by rememberUpdatedState(startMs)
    val latestEnd by rememberUpdatedState(endMs)
    val latestOnStart by rememberUpdatedState(onStartChange)
    val latestOnEnd by rememberUpdatedState(onEndChange)
    val latestOnSeek by rememberUpdatedState(onSeek)

    val density = LocalDensity.current
    val handleWidthPx = with(density) { 22.dp.toPx() }
    val touchSlopPx = with(density) { 30.dp.toPx() }
    val cornerRadiusPx = with(density) { 10.dp.toPx() }
    val borderStrokePx = with(density) { 3.dp.toPx() }

    val imageBitmaps = remember(frames) {
        frames.map { it.asImageBitmap() }
    }

    var activeTarget by remember { mutableStateOf(DragTarget.NONE) }
    var dragAccumulatorMs by remember { mutableStateOf(0f) }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(76.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(StudioSlate)
            .border(1.dp, StudioSlateBright, RoundedCornerShape(14.dp))
            .testTag("trim_timeline")
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .pointerInput(Unit) {
                    detectTapGestures { offset ->
                        val trackWidth = (size.width - 2 * handleWidthPx).coerceAtLeast(1f)
                        val fraction = ((offset.x - handleWidthPx) / trackWidth).coerceIn(0f, 1f)
                        val targetMs = (fraction * latestDuration).roundToInt().toLong()
                        val clamped = targetMs.coerceIn(latestStart, latestEnd)
                        latestOnSeek(clamped)
                    }
                }
                .pointerInput(Unit) {
                    detectHorizontalDragGestures(
                        onDragStart = { startOffset ->
                            val trackWidth = (size.width - 2 * handleWidthPx).coerceAtLeast(1f)
                            val startX = handleWidthPx + (latestStart.toFloat() / latestDuration) * trackWidth
                            val endX = handleWidthPx + (latestEnd.toFloat() / latestDuration) * trackWidth

                            val distStart = abs(startOffset.x - (startX - handleWidthPx / 2f))
                            val distEnd = abs(startOffset.x - (endX + handleWidthPx / 2f))

                            activeTarget = when {
                                distStart <= touchSlopPx && distStart <= distEnd -> {
                                    dragAccumulatorMs = latestStart.toFloat()
                                    DragTarget.START_HANDLE
                                }
                                distEnd <= touchSlopPx -> {
                                    dragAccumulatorMs = latestEnd.toFloat()
                                    DragTarget.END_HANDLE
                                }
                                else -> {
                                    val tapFrac = ((startOffset.x - handleWidthPx) / trackWidth).coerceIn(0f, 1f)
                                    val seekPos = (tapFrac * latestDuration).toLong()
                                        .coerceIn(latestStart, latestEnd)
                                    dragAccumulatorMs = seekPos.toFloat()
                                    latestOnSeek(seekPos)
                                    DragTarget.PLAYHEAD
                                }
                            }
                        },
                        onDragEnd = { activeTarget = DragTarget.NONE },
                        onDragCancel = { activeTarget = DragTarget.NONE },
                        onHorizontalDrag = { change, dragAmount ->
                            change.consume()
                            val trackWidth = (size.width - 2 * handleWidthPx).coerceAtLeast(1f)
                            val deltaMs = (dragAmount / trackWidth) * latestDuration
                            dragAccumulatorMs += deltaMs

                            when (activeTarget) {
                                DragTarget.START_HANDLE -> {
                                    val newStart = dragAccumulatorMs.roundToInt().toLong()
                                    latestOnStart(newStart)
                                    latestOnSeek(newStart.coerceIn(0L, latestEnd))
                                }
                                DragTarget.END_HANDLE -> {
                                    val newEnd = dragAccumulatorMs.roundToInt().toLong()
                                    latestOnEnd(newEnd)
                                    latestOnSeek(newEnd.coerceIn(latestStart, latestDuration))
                                }
                                DragTarget.PLAYHEAD -> {
                                    val seekPos = dragAccumulatorMs.roundToInt().toLong()
                                        .coerceIn(latestStart, latestEnd)
                                    latestOnSeek(seekPos)
                                }
                                DragTarget.NONE -> Unit
                            }
                        }
                    )
                }
        ) {
            val trackWidth = (size.width - 2 * handleWidthPx).coerceAtLeast(1f)
            val trackHeight = size.height

            // 1. Filmstrip background frames
            if (imageBitmaps.isNotEmpty()) {
                val tileWidth = trackWidth / imageBitmaps.size
                imageBitmaps.forEachIndexed { index, img ->
                    val left = (handleWidthPx + index * tileWidth).roundToInt()
                    val right = (handleWidthPx + (index + 1) * tileWidth).roundToInt()
                    drawImage(
                        image = img,
                        dstOffset = IntOffset(left, 6),
                        dstSize = IntSize((right - left).coerceAtLeast(1), (trackHeight - 12).roundToInt())
                    )
                }
            } else {
                // Loading placeholder filmstrip bars
                val barCount = 12
                val barW = trackWidth / barCount
                for (i in 0 until barCount) {
                    drawRect(
                        color = if (i % 2 == 0) Color(0xFF1A202C) else Color(0xFF202736),
                        topLeft = Offset(handleWidthPx + i * barW, 6f),
                        size = Size(barW, trackHeight - 12f)
                    )
                }
            }

            val startFraction = (startMs.toFloat() / safeDuration).coerceIn(0f, 1f)
            val endFraction = (endMs.toFloat() / safeDuration).coerceIn(startFraction, 1f)
            val startX = handleWidthPx + startFraction * trackWidth
            val endX = handleWidthPx + endFraction * trackWidth

            // 2. Dimmed inactive regions outside trim window
            if (startX > handleWidthPx) {
                drawRect(
                    color = Color.Black.copy(alpha = 0.68f),
                    topLeft = Offset(handleWidthPx, 0f),
                    size = Size(startX - handleWidthPx, trackHeight)
                )
            }
            val trackRight = handleWidthPx + trackWidth
            if (endX < trackRight) {
                drawRect(
                    color = Color.Black.copy(alpha = 0.68f),
                    topLeft = Offset(endX, 0f),
                    size = Size(trackRight - endX, trackHeight)
                )
            }

            // 3. Top and Bottom Electric Coral trim rails
            drawRect(
                color = ElectricCoral,
                topLeft = Offset(startX, 0f),
                size = Size((endX - startX).coerceAtLeast(0f), borderStrokePx)
            )
            drawRect(
                color = ElectricCoral,
                topLeft = Offset(startX, trackHeight - borderStrokePx),
                size = Size((endX - startX).coerceAtLeast(0f), borderStrokePx)
            )

            // 4. Playhead scrubber inside selected window
            val playFraction = (currentPositionMs.toFloat() / safeDuration).coerceIn(0f, 1f)
            val playX = handleWidthPx + playFraction * trackWidth
            drawLine(
                color = StudioMint,
                start = Offset(playX, 0f),
                end = Offset(playX, trackHeight),
                strokeWidth = 3.dp.toPx()
            )
            drawCircle(
                color = StudioMint,
                radius = 5.dp.toPx(),
                center = Offset(playX, 7.dp.toPx())
            )

            // 5. Left In-Handle
            drawRoundRect(
                color = ElectricCoral,
                topLeft = Offset(startX - handleWidthPx, 0f),
                size = Size(handleWidthPx, trackHeight),
                cornerRadius = CornerRadius(cornerRadiusPx, cornerRadiusPx)
            )
            drawRect(
                color = ElectricCoral,
                topLeft = Offset(startX - handleWidthPx / 2f, 0f),
                size = Size(handleWidthPx / 2f, trackHeight)
            )
            // Tactile grip bar on Left Handle
            val gripHeight = trackHeight * 0.38f
            val gripTop = (trackHeight - gripHeight) / 2f
            drawLine(
                color = Color.White,
                start = Offset(startX - handleWidthPx * 0.55f, gripTop),
                end = Offset(startX - handleWidthPx * 0.55f, gripTop + gripHeight),
                strokeWidth = 2.5.dp.toPx()
            )

            // 6. Right Out-Handle
            drawRoundRect(
                color = ElectricCoral,
                topLeft = Offset(endX, 0f),
                size = Size(handleWidthPx, trackHeight),
                cornerRadius = CornerRadius(cornerRadiusPx, cornerRadiusPx)
            )
            drawRect(
                color = ElectricCoral,
                topLeft = Offset(endX, 0f),
                size = Size(handleWidthPx / 2f, trackHeight)
            )
            // Tactile grip bar on Right Handle
            drawLine(
                color = Color.White,
                start = Offset(endX + handleWidthPx * 0.55f, gripTop),
                end = Offset(endX + handleWidthPx * 0.55f, gripTop + gripHeight),
                strokeWidth = 2.5.dp.toPx()
            )
        }
    }
}
