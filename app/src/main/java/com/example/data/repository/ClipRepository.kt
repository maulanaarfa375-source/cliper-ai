package com.example.data.repository

import android.content.Context
import android.net.Uri
import com.example.data.local.ClipDao
import com.example.data.local.ClipEntity
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.withContext
import java.io.File

class ClipRepository(
    private val clipDao: ClipDao,
    private val context: Context
) {
    val allClips: Flow<List<ClipEntity>> = clipDao.getAllClips()

    fun getClipById(id: Long): Flow<ClipEntity?> = clipDao.getClipById(id)

    suspend fun insertClip(clip: ClipEntity): Long = clipDao.insertClip(clip)

    suspend fun renameClip(id: Long, newTitle: String) {
        val cleanTitle = newTitle.trim()
        if (cleanTitle.isNotEmpty()) {
            clipDao.updateTitle(id, cleanTitle)
        }
    }

    suspend fun deleteClip(clip: ClipEntity) = withContext(Dispatchers.IO) {
        clip.thumbnailPath?.let { path ->
            runCatching { File(path).delete() }
        }
        runCatching {
            val uri = Uri.parse(clip.fileUri)
            if (uri.scheme == "content") {
                context.contentResolver.delete(uri, null, null)
            }
        }
        clipDao.deleteClipById(clip.id)
    }
}
