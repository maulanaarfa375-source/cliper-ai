package com.example.data.media

import android.content.ContentValues
import android.content.Context
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import androidx.annotation.OptIn
import androidx.core.content.FileProvider
import androidx.media3.common.Effect
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.Presentation
import androidx.media3.effect.ScaleAndRotateTransformation
import androidx.media3.transformer.Composition
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.Effects
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.ProgressHolder
import androidx.media3.transformer.Transformer
import com.example.data.local.ClipEntity
import com.example.data.model.AspectRatioOption
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

@OptIn(UnstableApi::class)
class VideoExporter(private val context: Context) {

    private val mainHandler = Handler(Looper.getMainLooper())
    private var activeTransformer: Transformer? = null
    private var progressRunnable: Runnable? = null

    fun startExport(
        scope: CoroutineScope,
        sourceUri: Uri,
        clipTitle: String,
        startMs: Long,
        endMs: Long,
        aspectRatio: AspectRatioOption,
        isMuted: Boolean,
        rotationDegrees: Int,
        sourceWidth: Int,
        sourceHeight: Int,
        onProgress: (Int) -> Unit,
        onSuccess: (ClipEntity) -> Unit,
        onError: (String) -> Unit
    ) {
        cancel()

        val safeTitle = clipTitle.trim()
            .ifBlank { "Klip_${System.currentTimeMillis() % 10000}" }
        val sanitizedFilePrefix = safeTitle.replace(Regex("[^A-Za-z0-9_\\-]"), "_").take(32)
        val fileName = "${sanitizedFilePrefix}_${System.currentTimeMillis()}.mp4"
        val cacheDir = File(context.cacheDir, "exports").apply { mkdirs() }
        val tempOutputFile = File(cacheDir, fileName)
        if (tempOutputFile.exists()) tempOutputFile.delete()

        val clippingConfig = MediaItem.ClippingConfiguration.Builder()
            .setStartPositionMs(startMs.coerceAtLeast(0L))
            .setEndPositionMs(endMs.coerceAtLeast(startMs + 500L))
            .build()

        val inputMediaItem = MediaItem.Builder()
            .setUri(sourceUri)
            .setClippingConfiguration(clippingConfig)
            .build()

        val videoEffects = buildList<Effect> {
            val normalizedRotation = ((rotationDegrees % 360) + 360) % 360
            if (normalizedRotation != 0) {
                add(
                    ScaleAndRotateTransformation.Builder()
                        .setRotationDegrees(normalizedRotation.toFloat())
                        .build()
                )
            }
            aspectRatio.ratio?.let { targetRatio ->
                add(
                    Presentation.createForAspectRatio(
                        targetRatio,
                        Presentation.LAYOUT_SCALE_TO_FIT_WITH_CROP
                    )
                )
            }
        }

        val editedMediaItem = EditedMediaItem.Builder(inputMediaItem)
            .setRemoveAudio(isMuted)
            .setEffects(Effects(emptyList(), videoEffects))
            .build()

        val listener = object : Transformer.Listener {
            override fun onCompleted(composition: Composition, result: ExportResult) {
                stopProgressPolling()
                activeTransformer = null
                onProgress(100)

                scope.launch {
                    try {
                        val savedClip = persistExportedClip(
                            tempFile = tempOutputFile,
                            fileName = fileName,
                            title = safeTitle,
                            startMs = startMs,
                            endMs = endMs,
                            aspectRatio = aspectRatio,
                            isMuted = isMuted,
                            rotationDegrees = rotationDegrees,
                            fallbackWidth = if (result.width > 0) result.width else sourceWidth,
                            fallbackHeight = if (result.height > 0) result.height else sourceHeight,
                            fileSizeBytes = if (result.fileSizeBytes > 0) result.fileSizeBytes else tempOutputFile.length()
                        )
                        onSuccess(savedClip)
                    } catch (e: Exception) {
                        onError(e.localizedMessage ?: "Gagal menyimpan hasil video.")
                    } finally {
                        tempOutputFile.delete()
                    }
                }
            }

            override fun onError(
                composition: Composition,
                result: ExportResult,
                exception: ExportException
            ) {
                stopProgressPolling()
                activeTransformer = null
                tempOutputFile.delete()
                onError(exception.localizedMessage ?: "Terjadi kesalahan saat memproses video.")
            }
        }

        val transformer = Transformer.Builder(context)
            .addListener(listener)
            .build()

        activeTransformer = transformer
        transformer.start(editedMediaItem, tempOutputFile.absolutePath)

        val holder = ProgressHolder()
        val runnable = object : Runnable {
            override fun run() {
                val current = activeTransformer ?: return
                val state = current.getProgress(holder)
                if (state == Transformer.PROGRESS_STATE_AVAILABLE) {
                    onProgress(holder.progress.coerceIn(0, 99))
                }
                if (state != Transformer.PROGRESS_STATE_NOT_STARTED) {
                    mainHandler.postDelayed(this, 120L)
                }
            }
        }
        progressRunnable = runnable
        mainHandler.post(runnable)
    }

    fun cancel() {
        stopProgressPolling()
        activeTransformer?.let { transformer ->
            try {
                transformer.cancel()
            } catch (_: Exception) {
            }
        }
        activeTransformer = null
    }

    private fun stopProgressPolling() {
        progressRunnable?.let { mainHandler.removeCallbacks(it) }
        progressRunnable = null
    }

    private suspend fun persistExportedClip(
        tempFile: File,
        fileName: String,
        title: String,
        startMs: Long,
        endMs: Long,
        aspectRatio: AspectRatioOption,
        isMuted: Boolean,
        rotationDegrees: Int,
        fallbackWidth: Int,
        fallbackHeight: Int,
        fileSizeBytes: Long
    ): ClipEntity = withContext(Dispatchers.IO) {
        val savedUri: Uri = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = ContentValues().apply {
                put(MediaStore.Video.Media.DISPLAY_NAME, fileName)
                put(MediaStore.Video.Media.MIME_TYPE, "video/mp4")
                put(
                    MediaStore.Video.Media.RELATIVE_PATH,
                    "${Environment.DIRECTORY_MOVIES}/KlipCut"
                )
                put(MediaStore.Video.Media.IS_PENDING, 1)
            }
            val resolver = context.contentResolver
            val insertedUri = resolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values)
                ?: throw IllegalStateException("Tidak dapat membuat file di MediaStore.")
            resolver.openOutputStream(insertedUri)?.use { out ->
                FileInputStream(tempFile).use { input ->
                    input.copyTo(out)
                }
            } ?: throw IllegalStateException("Gagal menulis file video ke Galeri.")

            values.clear()
            values.put(MediaStore.Video.Media.IS_PENDING, 0)
            resolver.update(insertedUri, values, null, null)
            insertedUri
        } else {
            val moviesDir = File(
                context.getExternalFilesDir(Environment.DIRECTORY_MOVIES),
                "KlipCut"
            ).apply { mkdirs() }
            val destFile = File(moviesDir, fileName)
            FileInputStream(tempFile).use { input ->
                FileOutputStream(destFile).use { out ->
                    input.copyTo(out)
                }
            }
            FileProvider.getUriForFile(
                context,
                "${context.packageName}.fileprovider",
                destFile
            )
        }

        val thumbPath = VideoMetadataExtractor.saveClipThumbnail(
            context = context,
            uri = savedUri,
            timeMs = 200L,
            fileName = "thumb_${System.currentTimeMillis()}"
        )

        ClipEntity(
            title = title,
            fileUri = savedUri.toString(),
            thumbnailPath = thumbPath,
            startMs = startMs,
            endMs = endMs,
            durationMs = (endMs - startMs).coerceAtLeast(500L),
            width = fallbackWidth,
            height = fallbackHeight,
            aspectRatioLabel = aspectRatio.label,
            isMuted = isMuted,
            rotationDegrees = rotationDegrees,
            fileSizeBytes = fileSizeBytes.coerceAtLeast(tempFile.length())
        )
    }
}
