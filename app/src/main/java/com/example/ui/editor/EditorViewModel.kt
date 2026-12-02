package com.example.ui.editor

import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.example.data.media.VideoExporter
import com.example.data.media.VideoMetadataExtractor
import com.example.data.model.AspectRatioOption
import com.example.data.model.DurationPreset
import com.example.data.model.ExportState
import com.example.data.model.VideoMetadata
import com.example.data.repository.ClipRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class EditorUiState(
    val isLoading: Boolean = true,
    val errorMessage: String? = null,
    val metadata: VideoMetadata? = null,
    val filmstripFrames: List<Bitmap> = emptyList(),
    val startMs: Long = 0L,
    val endMs: Long = 0L,
    val currentPositionMs: Long = 0L,
    val isPlaying: Boolean = true,
    val isLoopingSelection: Boolean = true,
    val isMuted: Boolean = false,
    val rotationDegrees: Int = 0,
    val selectedAspectRatio: AspectRatioOption = AspectRatioOption.ORIGINAL,
    val selectedPreset: DurationPreset = DurationPreset.CUSTOM,
    val clipTitle: String = "",
    val exportState: ExportState = ExportState.Idle
) {
    val selectedDurationMs: Long
        get() = (endMs - startMs).coerceAtLeast(0L)
}

class EditorViewModel(
    private val appContext: Context,
    private val repository: ClipRepository
) : ViewModel() {

    companion object {
        const val MIN_CLIP_DURATION_MS = 500L
    }

    private val videoExporter = VideoExporter(appContext)
    private var loadedUri: Uri? = null

    private val _uiState = MutableStateFlow(EditorUiState())
    val uiState: StateFlow<EditorUiState> = _uiState.asStateFlow()

    fun loadVideo(uri: Uri) {
        if (loadedUri == uri && _uiState.value.metadata != null) return
        loadedUri = uri

        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            try {
                val metadata = VideoMetadataExtractor.extractMetadata(appContext, uri)
                val initialEnd = metadata.durationMs.coerceAtLeast(MIN_CLIP_DURATION_MS)
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        metadata = metadata,
                        startMs = 0L,
                        endMs = initialEnd,
                        currentPositionMs = 0L,
                        clipTitle = "${metadata.title} (Klip)"
                    )
                }

                val frames = VideoMetadataExtractor.extractFilmstripFrames(
                    context = appContext,
                    uri = uri,
                    durationMs = metadata.durationMs,
                    frameCount = 12
                )
                _uiState.update { it.copy(filmstripFrames = frames) }
            } catch (e: Exception) {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        errorMessage = e.localizedMessage ?: "Gagal memuat file video."
                    )
                }
            }
        }
    }

    fun updateStartMs(newStartMs: Long) {
        _uiState.update { state ->
            val maxStart = (state.endMs - MIN_CLIP_DURATION_MS).coerceAtLeast(0L)
            val clamped = newStartMs.coerceIn(0L, maxStart)
            state.copy(
                startMs = clamped,
                currentPositionMs = clamped,
                selectedPreset = DurationPreset.CUSTOM
            )
        }
    }

    fun updateEndMs(newEndMs: Long) {
        _uiState.update { state ->
            val total = state.metadata?.durationMs ?: return@update state
            val minEnd = (state.startMs + MIN_CLIP_DURATION_MS).coerceAtMost(total)
            val clamped = newEndMs.coerceIn(minEnd, total)
            state.copy(
                endMs = clamped,
                selectedPreset = DurationPreset.CUSTOM
            )
        }
    }

    fun nudgeStart(deltaMs: Long) {
        updateStartMs(_uiState.value.startMs + deltaMs)
    }

    fun nudgeEnd(deltaMs: Long) {
        updateEndMs(_uiState.value.endMs + deltaMs)
    }

    fun applyDurationPreset(preset: DurationPreset) {
        _uiState.update { state ->
            val total = state.metadata?.durationMs ?: return@update state
            val presetMs = preset.durationMs
            if (presetMs == null) {
                state.copy(selectedPreset = preset)
            } else if (total <= presetMs) {
                state.copy(
                    startMs = 0L,
                    endMs = total,
                    currentPositionMs = 0L,
                    selectedPreset = preset
                )
            } else {
                var newStart = state.startMs
                var newEnd = newStart + presetMs
                if (newEnd > total) {
                    newEnd = total
                    newStart = (total - presetMs).coerceAtLeast(0L)
                }
                state.copy(
                    startMs = newStart,
                    endMs = newEnd,
                    currentPositionMs = newStart,
                    selectedPreset = preset
                )
            }
        }
    }

    fun selectAspectRatio(option: AspectRatioOption) {
        _uiState.update { it.copy(selectedAspectRatio = option) }
    }

    fun rotate90() {
        _uiState.update { state ->
            state.copy(rotationDegrees = (state.rotationDegrees + 90) % 360)
        }
    }

    fun toggleMute() {
        _uiState.update { it.copy(isMuted = !it.isMuted) }
    }

    fun toggleLoopSelection() {
        _uiState.update { it.copy(isLoopingSelection = !it.isLoopingSelection) }
    }

    fun setPlaying(playing: Boolean) {
        _uiState.update { it.copy(isPlaying = playing) }
    }

    fun updateCurrentPosition(posMs: Long) {
        _uiState.update { it.copy(currentPositionMs = posMs) }
    }

    fun updateClipTitle(title: String) {
        _uiState.update { it.copy(clipTitle = title) }
    }

    fun startExport() {
        val state = _uiState.value
        val metadata = state.metadata ?: return
        if (state.exportState is ExportState.Exporting) return

        _uiState.update {
            it.copy(
                isPlaying = false,
                exportState = ExportState.Exporting(progressPercent = 0)
            )
        }

        videoExporter.startExport(
            scope = viewModelScope,
            sourceUri = metadata.uri,
            clipTitle = state.clipTitle,
            startMs = state.startMs,
            endMs = state.endMs,
            aspectRatio = state.selectedAspectRatio,
            isMuted = state.isMuted,
            rotationDegrees = state.rotationDegrees,
            sourceWidth = metadata.width,
            sourceHeight = metadata.height,
            onProgress = { pct ->
                _uiState.update { current ->
                    if (current.exportState is ExportState.Exporting) {
                        current.copy(exportState = ExportState.Exporting(pct))
                    } else current
                }
            },
            onSuccess = { clipEntity ->
                viewModelScope.launch {
                    val insertedId = repository.insertClip(clipEntity)
                    val saved = clipEntity.copy(id = insertedId)
                    _uiState.update { it.copy(exportState = ExportState.Success(saved)) }
                }
            },
            onError = { message ->
                _uiState.update { it.copy(exportState = ExportState.Error(message)) }
            }
        )
    }

    fun cancelExport() {
        videoExporter.cancel()
        _uiState.update { it.copy(exportState = ExportState.Idle) }
    }

    fun dismissExportResult() {
        _uiState.update { it.copy(exportState = ExportState.Idle) }
    }

    override fun onCleared() {
        super.onCleared()
        videoExporter.cancel()
    }

    class Factory(
        private val context: Context,
        private val repository: ClipRepository
    ) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T {
            return EditorViewModel(context.applicationContext, repository) as T
        }
    }
}
