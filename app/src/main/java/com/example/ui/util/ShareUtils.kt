package com.example.ui.util

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.Toast

object ShareUtils {
    fun shareVideo(context: Context, uriString: String, title: String) {
        try {
            val uri = Uri.parse(uriString)
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "video/mp4"
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_SUBJECT, title)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            val chooser = Intent.createChooser(shareIntent, "Bagikan Klip Video")
            context.startActivity(chooser)
        } catch (_: Exception) {
            Toast.makeText(context, "Tidak dapat membuka menu bagikan.", Toast.LENGTH_SHORT).show()
        }
    }
}
