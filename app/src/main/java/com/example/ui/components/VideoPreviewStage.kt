package com.example.ui.components

import android.net.Uri
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.annotation.OptIn
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.VolumeOff
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.FastForward
import androidx.compose.material.icons.filled.FastRewind
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Repeat
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.AspectRatioFrameLayout
import androidx.media3.ui.PlayerView
import com.example.R
import com.example.data.model.AspectRatioOption
import com.example.data.model.TimeFormatUtils
import com.example.ui.theme.ElectricCoral
import com.example.ui.theme.StudioMint
import com.example.ui.theme.StudioObsidian
import com.example.ui.theme.StudioSlate
import com.example.ui.theme.TimecodeTextStyle
import kotlinx.coroutines.delay

@OptIn(UnstableApi::class)
@Composable
fun VideoPreviewStage(
    videoUri: Uri,
    startMs: Long,
    endMs: Long,
    seekSignal: Pair<Long, Int>,
    isPlaying: Boolean,
    isMuted: Boolean,
    isLoopingSelection: Boolean,
    rotationDegrees: Int,
    aspectRatioOption: AspectRatioOption,
    sourceWidth: Int,
    sourceHeight: Int,
    onTogglePlay: () -> Unit,
    onToggleMute: () -> Unit,
    onToggleLoop: () -> Unit,
    onJumpToStart: () -> Unit,
    onJumpToEnd: () -> Unit,
    onPositionUpdate: (Long) -> Unit,
    onPlayingStateChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    val latestStart by rememberUpdatedState(startMs)
    val latestEnd by rememberUpdatedState(endMs)
    val latestLoop by rememberUpdatedState(isLoopingSelection)
    val latestOnPositionUpdate by rememberUpdatedState(onPositionUpdate)
    val latestOnPlayingChange by rememberUpdatedState(onPlayingStateChange)

    val exoPlayer = remember(videoUri) {
        ExoPlayer.Builder(context).build().apply {
            setMediaItem(MediaItem.fromUri(videoUri))
            prepare()
            playWhenReady = true
        }
    }

    // Lifecycle pause/release
    DisposableEffect(exoPlayer, lifecycleOwner) {
        val listener = object : Player.Listener {
            override fun onIsPlayingChanged(playing: Boolean) {
                latestOnPlayingChange(playing)
            }
        }
        exoPlayer.addListener(listener)

        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_PAUSE -> exoPlayer.pause()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)

        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            exoPlayer.removeListener(listener)
            exoPlayer.release()
        }
    }

    // Sync play/pause & mute
    LaunchedEffect(isPlaying) {
        if (isPlaying && !exoPlayer.isPlaying) {
            if (exoPlayer.currentPosition >= latestEnd || exoPlayer.currentPosition < latestStart) {
                exoPlayer.seekTo(latestStart)
            }
            exoPlayer.play()
        } else if (!isPlaying && exoPlayer.isPlaying) {
            exoPlayer.pause()
        }
    }

    LaunchedEffect(isMuted) {
        exoPlayer.volume = if (isMuted) 0f else 1f
    }

    // Handle explicit seek requests from timeline drag or nudge buttons
    LaunchedEffect(seekSignal) {
        val target = seekSignal.first
        if (seekSignal.second > 0) {
            exoPlayer.seekTo(target.coerceAtLeast(0L))
        }
    }

    // Poll playhead & enforce trim window looping
    LaunchedEffect(exoPlayer) {
        while (true) {
            val pos = exoPlayer.currentPosition
            latestOnPositionUpdate(pos)
            if (exoPlayer.isPlaying && pos >= latestEnd && latestEnd > latestStart) {
                if (latestLoop) {
                    exoPlayer.seekTo(latestStart)
                } else {
                    exoPlayer.pause()
                    exoPlayer.seekTo(latestEnd)
                }
            }
            delay(50L)
        }
    }

    val effectiveSourceRatio = remember(sourceWidth, sourceHeight, rotationDegrees) {
        val rotated = rotationDegrees == 90 || rotationDegrees == 270
        val w = if (rotated) sourceHeight else sourceWidth
        val h = if (rotated) sourceWidth else sourceHeight
        (w.toFloat() / h.coerceAtLeast(1).toFloat()).coerceIn(0.4f, 2.5f)
    }

    val targetFrameRatio = aspectRatioOption.ratio ?: effectiveSourceRatio
    val animatedAspect by animateFloatAsState(
        targetValue = targetFrameRatio,
        animationSpec = spring(),
        label = "preview_aspect"
    )
    val animatedRotation by animateFloatAsState(
        targetValue = rotationDegrees.toFloat(),
        animationSpec = spring(),
        label = "preview_rotation"
    )

    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(Color.Black)
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(20.dp))
    ) {
        // Video frame container with WYSIWYG aspect crop preview
        BoxWithConstraints(
            modifier = Modifier
                .fillMaxSize()
                .padding(bottom = 52.dp),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .then(
                        if (maxWidth / maxHeight > animatedAspect) {
                            Modifier.aspectRatio(animatedAspect, matchHeightConstraintsFirst = true)
                        } else {
                            Modifier.aspectRatio(animatedAspect, matchHeightConstraintsFirst = false)
                        }
                    )
                    .clip(RoundedCornerShape(10.dp))
                    .then(
                        if (aspectRatioOption != AspectRatioOption.ORIGINAL) {
                            Modifier.border(1.5.dp, ElectricCoral.copy(alpha = 0.85f), RoundedCornerShape(10.dp))
                        } else Modifier
                    )
                    .clickable(onClick = onTogglePlay)
            ) {
                AndroidView(
                    factory = { ctx ->
                        PlayerView(ctx).apply {
                            player = exoPlayer
                            useController = false
                            resizeMode = if (aspectRatioOption == AspectRatioOption.ORIGINAL) {
                                AspectRatioFrameLayout.RESIZE_MODE_FIT
                            } else {
                                AspectRatioFrameLayout.RESIZE_MODE_ZOOM
                            }
                            layoutParams = FrameLayout.LayoutParams(
                                ViewGroup.LayoutParams.MATCH_PARENT,
                                ViewGroup.LayoutParams.MATCH_PARENT
                            )
                        }
                    },
                    update = { view ->
                        view.resizeMode = if (aspectRatioOption == AspectRatioOption.ORIGINAL) {
                            AspectRatioFrameLayout.RESIZE_MODE_FIT
                        } else {
                            AspectRatioFrameLayout.RESIZE_MODE_ZOOM
                        }
                    },
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer {
                            rotationZ = animatedRotation
                        }
                )
            }

            // Center Play overlay badge when paused
            if (!isPlaying) {
                Surface(
                    shape = CircleShape,
                    color = StudioObsidian.copy(alpha = 0.72f),
                    modifier = Modifier
                        .size(56.dp)
                        .clickable(onClick = onTogglePlay)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = Icons.Filled.PlayArrow,
                            contentDescription = stringResource(R.string.play_cd),
                            tint = Color.White,
                            modifier = Modifier.size(32.dp)
                        )
                    }
                }
            }

            // Top-left aspect & resolution pill
            Surface(
                shape = RoundedCornerShape(50),
                color = StudioObsidian.copy(alpha = 0.72f),
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(10.dp)
            ) {
                Text(
                    text = "${aspectRatioOption.label} • ${sourceWidth}×${sourceHeight}",
                    style = MaterialTheme.typography.labelSmall,
                    color = Color.White.copy(alpha = 0.9f),
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                )
            }
        }

        // Bottom Studio Transport Bar
        Row(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        listOf(Color.Transparent, StudioSlate.copy(alpha = 0.96f))
                    )
                )
                .padding(horizontal = 8.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(
                    onClick = onJumpToStart,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("jump_start_button")
                ) {
                    Icon(
                        imageVector = Icons.Filled.FastRewind,
                        contentDescription = stringResource(R.string.jump_start_cd),
                        tint = MaterialTheme.colorScheme.onSurface
                    )
                }

                IconButton(
                    onClick = onTogglePlay,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("play_pause_button")
                ) {
                    Icon(
                        imageVector = if (isPlaying) Icons.Filled.Pause else Icons.Filled.PlayArrow,
                        contentDescription = stringResource(
                            if (isPlaying) R.string.pause_cd else R.string.play_cd
                        ),
                        tint = ElectricCoral
                    )
                }

                IconButton(
                    onClick = onJumpToEnd,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("jump_end_button")
                ) {
                    Icon(
                        imageVector = Icons.Filled.FastForward,
                        contentDescription = stringResource(R.string.jump_end_cd),
                        tint = MaterialTheme.colorScheme.onSurface
                    )
                }
            }

            // Tabular Live Duration Readout
            val elapsedInClip = (exoPlayer.currentPosition - startMs).coerceAtLeast(0L)
            val clipLength = (endMs - startMs).coerceAtLeast(0L)
            Text(
                text = "${TimeFormatUtils.formatTimecodeWithTenths(elapsedInClip)} / ${
                    TimeFormatUtils.formatTimecodeWithTenths(clipLength)
                }",
                style = TimecodeTextStyle,
                color = StudioMint
            )

            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(
                    onClick = onToggleLoop,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("loop_toggle_button")
                ) {
                    Icon(
                        imageVector = Icons.Filled.Repeat,
                        contentDescription = stringResource(R.string.loop_preview_label),
                        tint = if (isLoopingSelection) StudioMint else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                IconButton(
                    onClick = onToggleMute,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("mute_toggle_button")
                ) {
                    Icon(
                        imageVector = if (isMuted) {
                            Icons.AutoMirrored.Filled.VolumeOff
                        } else {
                            Icons.AutoMirrored.Filled.VolumeUp
                        },
                        contentDescription = stringResource(
                            if (isMuted) R.string.unmute_cd else R.string.mute_cd
                        ),
                        tint = if (isMuted) ElectricCoral else MaterialTheme.colorScheme.onSurface
                    )
                }
            }
        }
    }
}
