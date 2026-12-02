package com.example.ui.editor

import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.RotateRight
import androidx.compose.material.icons.automirrored.filled.VolumeOff
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.AspectRatio
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ContentCut
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Timer
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.R
import com.example.data.model.AspectRatioOption
import com.example.data.model.DurationPreset
import com.example.data.model.ExportState
import com.example.data.model.TimeFormatUtils
import com.example.ui.components.TrimTimeline
import com.example.ui.components.VideoPreviewStage
import com.example.ui.theme.ElectricCoral
import com.example.ui.theme.LargeTimecodeTextStyle
import com.example.ui.theme.StudioMint
import com.example.ui.theme.StudioObsidian
import com.example.ui.theme.StudioSlate
import com.example.ui.theme.StudioSlateBright
import com.example.ui.theme.StudioSlateElevated
import com.example.ui.theme.TimecodeTextStyle
import com.example.ui.util.ShareUtils

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EditorScreen(
    videoUri: Uri,
    viewModel: EditorViewModel,
    onBack: () -> Unit,
    onExportCompletedAndDone: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    val context = LocalContext.current

    var seekTargetMs by remember { mutableLongStateOf(0L) }
    var seekCounter by remember { mutableIntStateOf(0) }

    val triggerSeek: (Long) -> Unit = { targetMs ->
        seekTargetMs = targetMs
        seekCounter += 1
        viewModel.updateCurrentPosition(targetMs)
    }

    LaunchedEffect(videoUri) {
        viewModel.loadVideo(videoUri)
    }

    BackHandler(enabled = uiState.exportState is ExportState.Exporting) {
        viewModel.cancelExport()
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        contentWindowInsets = WindowInsets.safeDrawing,
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = stringResource(R.string.editor_title),
                            style = MaterialTheme.typography.titleLarge
                        )
                        uiState.metadata?.let { meta ->
                            Text(
                                text = meta.title,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                },
                navigationIcon = {
                    IconButton(
                        onClick = onBack,
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("editor_back_button")
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = stringResource(R.string.back_cd)
                        )
                    }
                },
                actions = {
                    Button(
                        onClick = { viewModel.startExport() },
                        enabled = !uiState.isLoading && uiState.metadata != null &&
                            uiState.exportState !is ExportState.Exporting,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = ElectricCoral,
                            contentColor = Color.White
                        ),
                        shape = RoundedCornerShape(12.dp),
                        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
                        modifier = Modifier
                            .padding(end = 12.dp)
                            .minimumInteractiveComponentSize()
                            .testTag("export_clip_button")
                    ) {
                        Icon(
                            imageVector = Icons.Filled.ContentCut,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = stringResource(R.string.export_clip_cta),
                            style = MaterialTheme.typography.labelLarge
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = StudioObsidian,
                    titleContentColor = MaterialTheme.colorScheme.onBackground
                )
            )
        }
    ) { innerPadding ->
        when {
            uiState.isLoading -> {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(innerPadding),
                    contentAlignment = Alignment.Center
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        CircularProgressIndicator(color = ElectricCoral)
                        Text(
                            text = "Memuat video…",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            uiState.errorMessage != null || uiState.metadata == null -> {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(innerPadding)
                        .padding(24.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.ErrorOutline,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.error,
                            modifier = Modifier.size(44.dp)
                        )
                        Text(
                            text = uiState.errorMessage ?: "Video tidak dapat diputar.",
                            style = MaterialTheme.typography.titleMedium
                        )
                        Button(onClick = onBack) {
                            Text(stringResource(R.string.back_cd))
                        }
                    }
                }
            }

            else -> {
                val metadata = uiState.metadata!!
                BoxWithConstraints(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(innerPadding)
                ) {
                    val isWideScreen = maxWidth >= 680.dp

                    if (isWideScreen) {
                        Row(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(horizontal = 16.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.spacedBy(16.dp)
                        ) {
                            VideoPreviewStage(
                                videoUri = metadata.uri,
                                startMs = uiState.startMs,
                                endMs = uiState.endMs,
                                seekSignal = seekTargetMs to seekCounter,
                                isPlaying = uiState.isPlaying,
                                isMuted = uiState.isMuted,
                                isLoopingSelection = uiState.isLoopingSelection,
                                rotationDegrees = uiState.rotationDegrees,
                                aspectRatioOption = uiState.selectedAspectRatio,
                                sourceWidth = metadata.width,
                                sourceHeight = metadata.height,
                                onTogglePlay = { viewModel.setPlaying(!uiState.isPlaying) },
                                onToggleMute = { viewModel.toggleMute() },
                                onToggleLoop = { viewModel.toggleLoopSelection() },
                                onJumpToStart = { triggerSeek(uiState.startMs) },
                                onJumpToEnd = { triggerSeek(uiState.endMs) },
                                onPositionUpdate = { viewModel.updateCurrentPosition(it) },
                                onPlayingStateChange = { viewModel.setPlaying(it) },
                                modifier = Modifier
                                    .weight(1.1f)
                                    .fillMaxHeight()
                            )

                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxHeight()
                                    .verticalScroll(rememberScrollState()),
                                verticalArrangement = Arrangement.spacedBy(14.dp)
                            ) {
                                EditorControlsContent(
                                    uiState = uiState,
                                    totalDurationMs = metadata.durationMs,
                                    onStartChange = { viewModel.updateStartMs(it) },
                                    onEndChange = { viewModel.updateEndMs(it) },
                                    onSeek = triggerSeek,
                                    onNudgeStart = { delta ->
                                        viewModel.nudgeStart(delta)
                                        triggerSeek((uiState.startMs + delta).coerceAtLeast(0L))
                                    },
                                    onNudgeEnd = { delta ->
                                        viewModel.nudgeEnd(delta)
                                        triggerSeek(
                                            (uiState.endMs + delta).coerceAtMost(metadata.durationMs)
                                        )
                                    },
                                    onSelectPreset = { preset ->
                                        viewModel.applyDurationPreset(preset)
                                        triggerSeek(viewModel.uiState.value.startMs)
                                    },
                                    onSelectAspectRatio = { viewModel.selectAspectRatio(it) },
                                    onRotate90 = { viewModel.rotate90() },
                                    onToggleMute = { viewModel.toggleMute() },
                                    onTitleChange = { viewModel.updateClipTitle(it) }
                                )
                            }
                        }
                    } else {
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .verticalScroll(rememberScrollState())
                                .padding(horizontal = 16.dp, vertical = 8.dp),
                            verticalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            VideoPreviewStage(
                                videoUri = metadata.uri,
                                startMs = uiState.startMs,
                                endMs = uiState.endMs,
                                seekSignal = seekTargetMs to seekCounter,
                                isPlaying = uiState.isPlaying,
                                isMuted = uiState.isMuted,
                                isLoopingSelection = uiState.isLoopingSelection,
                                rotationDegrees = uiState.rotationDegrees,
                                aspectRatioOption = uiState.selectedAspectRatio,
                                sourceWidth = metadata.width,
                                sourceHeight = metadata.height,
                                onTogglePlay = { viewModel.setPlaying(!uiState.isPlaying) },
                                onToggleMute = { viewModel.toggleMute() },
                                onToggleLoop = { viewModel.toggleLoopSelection() },
                                onJumpToStart = { triggerSeek(uiState.startMs) },
                                onJumpToEnd = { triggerSeek(uiState.endMs) },
                                onPositionUpdate = { viewModel.updateCurrentPosition(it) },
                                onPlayingStateChange = { viewModel.setPlaying(it) },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(270.dp)
                            )

                            EditorControlsContent(
                                uiState = uiState,
                                totalDurationMs = metadata.durationMs,
                                onStartChange = { viewModel.updateStartMs(it) },
                                onEndChange = { viewModel.updateEndMs(it) },
                                onSeek = triggerSeek,
                                onNudgeStart = { delta ->
                                    viewModel.nudgeStart(delta)
                                    triggerSeek((uiState.startMs + delta).coerceAtLeast(0L))
                                },
                                onNudgeEnd = { delta ->
                                    viewModel.nudgeEnd(delta)
                                    triggerSeek(
                                        (uiState.endMs + delta).coerceAtMost(metadata.durationMs)
                                    )
                                },
                                onSelectPreset = { preset ->
                                    viewModel.applyDurationPreset(preset)
                                    triggerSeek(viewModel.uiState.value.startMs)
                                },
                                onSelectAspectRatio = { viewModel.selectAspectRatio(it) },
                                onRotate90 = { viewModel.rotate90() },
                                onToggleMute = { viewModel.toggleMute() },
                                onTitleChange = { viewModel.updateClipTitle(it) }
                            )

                            Spacer(modifier = Modifier.height(16.dp))
                        }
                    }
                }
            }
        }
    }

    // Export Modal Overlay
    when (val export = uiState.exportState) {
        is ExportState.Exporting -> {
            Dialog(
                onDismissRequest = {},
                properties = DialogProperties(dismissOnBackPress = false, dismissOnClickOutside = false)
            ) {
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = StudioSlate,
                    border = BorderStroke(1.dp, StudioSlateBright),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Text(
                            text = stringResource(R.string.exporting_title),
                            style = MaterialTheme.typography.titleLarge
                        )
                        Text(
                            text = "${export.progressPercent}%",
                            style = LargeTimecodeTextStyle,
                            color = StudioMint
                        )
                        LinearProgressIndicator(
                            progress = { (export.progressPercent / 100f).coerceIn(0f, 1f) },
                            color = ElectricCoral,
                            trackColor = StudioSlateElevated,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .clip(RoundedCornerShape(50))
                        )
                        TextButton(
                            onClick = { viewModel.cancelExport() },
                            modifier = Modifier
                                .minimumInteractiveComponentSize()
                                .testTag("cancel_export_button")
                        ) {
                            Text(
                                text = stringResource(R.string.cancel_export),
                                color = MaterialTheme.colorScheme.error
                            )
                        }
                    }
                }
            }
        }

        is ExportState.Success -> {
            val savedClip = export.clip
            Dialog(onDismissRequest = { viewModel.dismissExportResult() }) {
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = StudioSlate,
                    border = BorderStroke(1.dp, StudioSlateBright),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Surface(
                            shape = CircleShape,
                            color = StudioMint.copy(alpha = 0.16f),
                            modifier = Modifier.size(64.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Filled.CheckCircle,
                                    contentDescription = null,
                                    tint = StudioMint,
                                    modifier = Modifier.size(36.dp)
                                )
                            }
                        }

                        Text(
                            text = stringResource(R.string.export_success_title),
                            style = MaterialTheme.typography.titleLarge
                        )
                        Text(
                            text = stringResource(R.string.export_success_subtitle),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )

                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = StudioSlateElevated,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = savedClip.title,
                                    style = MaterialTheme.typography.titleSmall,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.weight(1f)
                                )
                                Text(
                                    text = "${TimeFormatUtils.formatDurationShort(savedClip.durationMs)} • ${
                                        TimeFormatUtils.formatFileSize(savedClip.fileSizeBytes)
                                    }",
                                    style = TimecodeTextStyle,
                                    color = StudioMint
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(4.dp))

                        Button(
                            onClick = {
                                ShareUtils.shareVideo(context, savedClip.fileUri, savedClip.title)
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = ElectricCoral),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .minimumInteractiveComponentSize()
                                .testTag("export_share_button")
                        ) {
                            Icon(Icons.Filled.Share, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(stringResource(R.string.share_clip))
                        }

                        OutlinedButton(
                            onClick = {
                                viewModel.dismissExportResult()
                                onExportCompletedAndDone()
                            },
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .minimumInteractiveComponentSize()
                                .testTag("export_done_button")
                        ) {
                            Text(stringResource(R.string.done_back_studio))
                        }
                    }
                }
            }
        }

        is ExportState.Error -> {
            Dialog(onDismissRequest = { viewModel.dismissExportResult() }) {
                Surface(
                    shape = RoundedCornerShape(24.dp),
                    color = StudioSlate,
                    border = BorderStroke(1.dp, StudioSlateBright),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.ErrorOutline,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.error,
                            modifier = Modifier.size(40.dp)
                        )
                        Text(
                            text = "Ekspor Gagal",
                            style = MaterialTheme.typography.titleLarge
                        )
                        Text(
                            text = export.message,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Button(
                            onClick = { viewModel.dismissExportResult() },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("Tutup")
                        }
                    }
                }
            }
        }

        ExportState.Idle -> Unit
    }
}

@Composable
private fun EditorControlsContent(
    uiState: EditorUiState,
    totalDurationMs: Long,
    onStartChange: (Long) -> Unit,
    onEndChange: (Long) -> Unit,
    onSeek: (Long) -> Unit,
    onNudgeStart: (Long) -> Unit,
    onNudgeEnd: (Long) -> Unit,
    onSelectPreset: (DurationPreset) -> Unit,
    onSelectAspectRatio: (AspectRatioOption) -> Unit,
    onRotate90: () -> Unit,
    onToggleMute: () -> Unit,
    onTitleChange: (String) -> Unit
) {
    // 1. Timecode Readout Strip
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = StudioSlate,
        border = BorderStroke(1.dp, StudioSlateBright),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            TimecodeMetric(
                label = stringResource(R.string.start_label),
                value = TimeFormatUtils.formatTimecodeWithTenths(uiState.startMs),
                accent = MaterialTheme.colorScheme.onSurface
            )
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = ElectricCoral.copy(alpha = 0.14f),
                border = BorderStroke(1.dp, ElectricCoral.copy(alpha = 0.4f))
            ) {
                Column(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = stringResource(R.string.duration_label),
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFFFFB4A1)
                    )
                    Text(
                        text = TimeFormatUtils.formatTimecodeWithTenths(uiState.selectedDurationMs),
                        style = LargeTimecodeTextStyle,
                        color = ElectricCoral
                    )
                }
            }
            TimecodeMetric(
                label = stringResource(R.string.end_label),
                value = TimeFormatUtils.formatTimecodeWithTenths(uiState.endMs),
                accent = MaterialTheme.colorScheme.onSurface
            )
        }
    }

    // 2. Interactive Filmstrip Trim Timeline
    TrimTimeline(
        durationMs = totalDurationMs,
        startMs = uiState.startMs,
        endMs = uiState.endMs,
        currentPositionMs = uiState.currentPositionMs,
        frames = uiState.filmstripFrames,
        onStartChange = onStartChange,
        onEndChange = onEndChange,
        onSeek = onSeek
    )

    // 3. Precision Nudge Buttons (-0.5d / +0.5d)
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            NudgeChip(
                label = "Mulai -0.5d",
                onClick = { onNudgeStart(-500L) },
                testTag = "nudge_start_minus"
            )
            NudgeChip(
                label = "+0.5d",
                onClick = { onNudgeStart(500L) },
                testTag = "nudge_start_plus"
            )
        }
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            NudgeChip(
                label = "Akhir -0.5d",
                onClick = { onNudgeEnd(-500L) },
                testTag = "nudge_end_minus"
            )
            NudgeChip(
                label = "+0.5d",
                onClick = { onNudgeEnd(500L) },
                testTag = "nudge_end_plus"
            )
        }
    }

    // 4. Quick Duration Presets
    StudioToolSection(
        icon = Icons.Filled.Timer,
        title = stringResource(R.string.preset_duration_label)
    ) {
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            DurationPreset.entries.forEach { preset ->
                val selected = uiState.selectedPreset == preset
                FilterChip(
                    selected = selected,
                    onClick = { onSelectPreset(preset) },
                    label = { Text(preset.label) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = ElectricCoral,
                        selectedLabelColor = Color.White,
                        containerColor = StudioSlateElevated,
                        labelColor = MaterialTheme.colorScheme.onSurface
                    ),
                    border = FilterChipDefaults.filterChipBorder(
                        enabled = true,
                        selected = selected,
                        borderColor = StudioSlateBright,
                        selectedBorderColor = ElectricCoral
                    ),
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("preset_${preset.name.lowercase()}")
                )
            }
        }
    }

    // 5. Aspect Ratio Crop Selector
    StudioToolSection(
        icon = Icons.Filled.AspectRatio,
        title = stringResource(R.string.aspect_ratio_label)
    ) {
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            AspectRatioOption.entries.forEach { option ->
                val selected = uiState.selectedAspectRatio == option
                FilterChip(
                    selected = selected,
                    onClick = { onSelectAspectRatio(option) },
                    label = { Text(option.label) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = StudioMint,
                        selectedLabelColor = StudioObsidian,
                        containerColor = StudioSlateElevated,
                        labelColor = MaterialTheme.colorScheme.onSurface
                    ),
                    border = FilterChipDefaults.filterChipBorder(
                        enabled = true,
                        selected = selected,
                        borderColor = StudioSlateBright,
                        selectedBorderColor = StudioMint
                    ),
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("aspect_${option.id}")
                )
            }
        }
    }

    // 6. Audio & Rotation Controls + Title
    StudioToolSection(
        icon = Icons.AutoMirrored.Filled.RotateRight,
        title = stringResource(R.string.audio_rotate_label)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            FilterChip(
                selected = uiState.isMuted,
                onClick = onToggleMute,
                leadingIcon = {
                    Icon(
                        imageVector = if (uiState.isMuted) {
                            Icons.AutoMirrored.Filled.VolumeOff
                        } else {
                            Icons.AutoMirrored.Filled.VolumeUp
                        },
                        contentDescription = null,
                        modifier = Modifier.size(18.dp)
                    )
                },
                label = { Text(stringResource(R.string.mute_audio_label)) },
                colors = FilterChipDefaults.filterChipColors(
                    selectedContainerColor = ElectricCoral.copy(alpha = 0.2f),
                    selectedLabelColor = ElectricCoral,
                    selectedLeadingIconColor = ElectricCoral,
                    containerColor = StudioSlateElevated
                ),
                modifier = Modifier
                    .weight(1f)
                    .minimumInteractiveComponentSize()
                    .testTag("tool_mute_chip")
            )

            OutlinedButton(
                onClick = onRotate90,
                shape = RoundedCornerShape(10.dp),
                border = BorderStroke(1.dp, StudioSlateBright),
                modifier = Modifier
                    .weight(1f)
                    .minimumInteractiveComponentSize()
                    .testTag("tool_rotate_button")
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.RotateRight,
                    contentDescription = stringResource(R.string.rotate_cd),
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = if (uiState.rotationDegrees == 0) {
                        "Putar 90°"
                    } else {
                        "Putar (${uiState.rotationDegrees}°)"
                    },
                    maxLines = 1
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        OutlinedTextField(
            value = uiState.clipTitle,
            onValueChange = onTitleChange,
            singleLine = true,
            label = { Text(stringResource(R.string.clip_title_label)) },
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier
                .fillMaxWidth()
                .testTag("clip_title_input")
        )
    }
}

@Composable
private fun TimecodeMetric(
    label: String,
    value: String,
    accent: Color
) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(modifier = Modifier.height(2.dp))
        Text(
            text = value,
            style = TimecodeTextStyle.copy(fontWeight = FontWeight.SemiBold),
            color = accent
        )
    }
}

@Composable
private fun NudgeChip(
    label: String,
    onClick: () -> Unit,
    testTag: String
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(10.dp),
        color = StudioSlateElevated,
        border = BorderStroke(1.dp, StudioSlateBright),
        modifier = Modifier
            .minimumInteractiveComponentSize()
            .testTag(testTag)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurface,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 10.dp)
        )
    }
}

@Composable
private fun StudioToolSection(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    title: String,
    content: @Composable () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = StudioSlate,
        border = BorderStroke(1.dp, StudioSlateBright),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = StudioMint,
                    modifier = Modifier.size(18.dp)
                )
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSurface
                )
            }
            content()
        }
    }
}
