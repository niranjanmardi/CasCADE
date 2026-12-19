package com.isaisambavam.app.ui.wrapped

import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import androidx.core.content.FileProvider
import com.isaisambavam.app.data.personal.PersonalProfileState
import com.isaisambavam.app.data.personal.WrappedAnalytics
import com.isaisambavam.app.data.personal.WrappedReport
import java.io.File
import java.io.FileOutputStream

enum class WrappedCardFormat(val label: String, val widthPx: Int, val heightPx: Int) {
    STORY("Instagram Story (1080 × 1920)", 1080, 1920),
    SQUARE("Square Post (1080 × 1080)", 1080, 1080),
}

data class WrappedShareOptions(
    val format: WrappedCardFormat = WrappedCardFormat.STORY,
    val includeMusicAge: Boolean = true,
    val includeActualAge: Boolean = false,
    val includeFavouriteArtist: Boolean = true,
    val includeFavouriteEra: Boolean = true,
    val includeListeningTime: Boolean = true,
    val includeFavouriteLanguage: Boolean = true,
    val includeDisplayName: Boolean = false,
)

/**
 * Renders high-resolution local PNG Wrapped cards (Story 1080x1920 / Square 1080x1080)
 * using Android Canvas with zero external APIs or watermark dependencies.
 */
object WrappedShareCardGenerator {

    fun renderBitmap(
        report: WrappedReport,
        profile: PersonalProfileState,
        options: WrappedShareOptions,
    ): Bitmap {
        val w = options.format.widthPx
        val h = options.format.heightPx
        val isStory = options.format == WrappedCardFormat.STORY
        val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)

        // 1. Deep cinematic dark background with warm orange & red glows
        val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG)
        bgPaint.shader = LinearGradient(
            0f,
            0f,
            w.toFloat(),
            h.toFloat(),
            intArrayOf(
                Color.parseColor("#120806"),
                Color.parseColor("#1D0B07"),
                Color.parseColor("#100605"),
            ),
            null,
            Shader.TileMode.CLAMP,
        )
        canvas.drawRect(0f, 0f, w.toFloat(), h.toFloat(), bgPaint)

        val topGlow = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = RadialGradient(
                w * 0.15f,
                h * 0.14f,
                w * 0.88f,
                intArrayOf(Color.argb(145, 255, 138, 0), Color.TRANSPARENT),
                null,
                Shader.TileMode.CLAMP,
            )
        }
        canvas.drawCircle(w * 0.15f, h * 0.14f, w * 0.88f, topGlow)

        val bottomGlow = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = RadialGradient(
                w * 0.86f,
                h * 0.88f,
                w * 0.82f,
                intArrayOf(Color.argb(135, 229, 35, 37), Color.TRANSPARENT),
                null,
                Shader.TileMode.CLAMP,
            )
        }
        canvas.drawCircle(w * 0.86f, h * 0.88f, w * 0.82f, bottomGlow)

        // Subtle vinyl ring decoration in top-right corner
        val vinylPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 3f
            color = Color.argb(40, 255, 173, 104)
        }
        val vinylCenterX = w * 0.84f
        val vinylCenterY = if (isStory) h * 0.16f else h * 0.18f
        listOf(120f, 170f, 225f).forEach { r ->
            canvas.drawCircle(vinylCenterX, vinylCenterY, r, vinylPaint)
        }

        val padX = 84f
        var cursorY = if (isStory) 140f else 82f

        // 2. Waveform emblem + ISAI WRAPPED header
        val waveHeights = listOf(18f, 34f, 52f, 68f, 46f, 32f, 16f)
        val wavePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                padX,
                cursorY,
                padX,
                cursorY + 68f,
                Color.parseColor("#FF9D00"),
                Color.parseColor("#E52325"),
                Shader.TileMode.CLAMP,
            )
        }
        waveHeights.forEachIndexed { idx, barH ->
            val left = padX + idx * 14f
            val top = cursorY + (68f - barH) / 2f
            canvas.drawRoundRect(
                RectF(left, top, left + 8f, top + barH),
                4f,
                4f,
                wavePaint,
            )
        }
        cursorY += 96f

        val headerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#FFAD68")
            textSize = if (isStory) 34f else 28f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            letterSpacing = 0.18f
        }
        canvas.drawText("CasCade WRAPPED", padX, cursorY, headerPaint)
        cursorY += if (isStory) 54f else 42f

        val periodPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = if (isStory) 60f else 46f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            shader = LinearGradient(
                padX,
                cursorY - 50f,
                w * 0.8f,
                cursorY,
                Color.parseColor("#FFFFFF"),
                Color.parseColor("#FFAD68"),
                Shader.TileMode.CLAMP,
            )
        }
        canvas.drawText(report.periodTitle, padX, cursorY, periodPaint)
        cursorY += if (isStory) 42f else 30f

        if (options.includeDisplayName && profile.displayName.isNotBlank()) {
            val namePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor("#FFE4D6")
                textSize = if (isStory) 34f else 28f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText("${profile.displayName}'s Music Story", padX, cursorY, namePaint)
            cursorY += if (isStory) 46f else 34f
        }

        // 3. Music Age centerpiece card (when enabled and eligible)
        val hasMusicAge = options.includeMusicAge && report.musicAge.eligible && report.musicAge.musicAge != null
        if (hasMusicAge) {
            cursorY += if (isStory) 16f else 10f
            val cardHeight = if (isStory) 320f else 230f
            val cardRect = RectF(padX, cursorY, w - padX, cursorY + cardHeight)
            val cardBg = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.argb(38, 255, 255, 255)
            }
            val cardBorder = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 3f
                shader = LinearGradient(
                    cardRect.left,
                    cardRect.top,
                    cardRect.right,
                    cardRect.bottom,
                    Color.parseColor("#E52325"),
                    Color.parseColor("#FF8A00"),
                    Shader.TileMode.CLAMP,
                )
            }
            canvas.drawRoundRect(cardRect, 36f, 36f, cardBg)
            canvas.drawRoundRect(cardRect, 36f, 36f, cardBorder)

            val labelPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor("#FFAD68")
                textSize = if (isStory) 26f else 22f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                letterSpacing = 0.12f
            }
            canvas.drawText("MUSIC AGE", padX + 40f, cursorY + 60f, labelPaint)

            val bigAgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                textSize = if (isStory) 128f else 92f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                shader = LinearGradient(
                    padX + 40f,
                    cursorY + 60f,
                    padX + 260f,
                    cursorY + cardHeight,
                    Color.parseColor("#FF8A00"),
                    Color.parseColor("#E52325"),
                    Shader.TileMode.CLAMP,
                )
            }
            val musicAgeText = report.musicAge.musicAge.toString()
            canvas.drawText(musicAgeText, padX + 40f, cursorY + if (isStory) 196f else 148f, bigAgePaint)

            if (options.includeActualAge && report.ageComparison != null) {
                val actualAgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = Color.parseColor("#FFEFE6")
                    textSize = if (isStory) 34f else 26f
                    typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                }
                canvas.drawText(
                    "Actual Age: ${report.ageComparison.actualAge}",
                    w - padX - 40f - actualAgePaint.measureText("Actual Age: ${report.ageComparison.actualAge}"),
                    cursorY + if (isStory) 126f else 96f,
                    actualAgePaint,
                )
            }

            if (options.includeFavouriteEra && report.eraPersonality != null) {
                val eraPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = Color.WHITE
                    textSize = if (isStory) 34f else 26f
                    typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                }
                canvas.drawText(
                    report.eraPersonality.title,
                    padX + 40f,
                    cursorY + cardHeight - if (isStory) 42f else 26f,
                    eraPaint,
                )
            }

            cursorY += cardHeight + if (isStory) 36f else 22f
        } else if (options.includeFavouriteEra && report.eraPersonality != null) {
            cursorY += 16f
            val eraTitlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.WHITE
                textSize = if (isStory) 48f else 38f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText(report.eraPersonality.title, padX, cursorY + 36f, eraTitlePaint)
            cursorY += if (isStory) 90f else 64f
        }

        // 4. Highlights rows
        val rows = buildList {
            if (options.includeListeningTime && report.hasAnyListeningData) {
                add("LISTENING TIME" to "${WrappedAnalytics.formatDurationReadable(report.totalMinutes)} · ${WrappedAnalytics.formatPlayCount(report.totalPlays)}")
            }
            if (options.includeFavouriteArtist && report.topFiveArtists.isNotEmpty()) {
                add("TOP ARTIST" to report.topFiveArtists.first().title)
            }
            if (options.includeFavouriteEra && report.favouriteDecade != null) {
                add("FAVOURITE ERA" to "${report.favouriteDecade}s")
            }
            if (options.includeFavouriteLanguage && report.mostListenedLanguage != null) {
                add("TOP LANGUAGE" to report.mostListenedLanguage.language.englishName)
            }
            if (!hasMusicAge && report.mostPlayedSong != null) {
                add("MOST PLAYED TRACK" to report.mostPlayedSong.song.title)
            }
        }

        val rowStep = if (isStory) 142f else 96f
        rows.take(if (isStory) 5 else 4).forEach { (k, v) ->
            val keyPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor("#FFAD68")
                textSize = if (isStory) 24f else 20f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                letterSpacing = 0.14f
            }
            val valPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.WHITE
                textSize = if (isStory) 44f else 32f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText(k, padX, cursorY + 26f, keyPaint)
            val truncated = android.text.TextUtils.ellipsize(
                v,
                valPaint,
                w - padX * 2f,
                android.text.TextUtils.TruncateAt.END,
            ).toString()
            canvas.drawText(truncated, padX, cursorY + if (isStory) 80f else 64f, valPaint)
            val linePaint = Paint().apply {
                color = Color.argb(35, 255, 255, 255)
                strokeWidth = 2f
            }
            canvas.drawLine(padX, cursorY + rowStep - 20f, w - padX, cursorY + rowStep - 20f, linePaint)
            cursorY += rowStep
        }

        // 5. Required ISAI Sambavam footer
        val footerTop = h - if (isStory) 156f else 104f
        val brandPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = if (isStory) 42f else 34f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            shader = LinearGradient(
                padX,
                footerTop,
                padX + 420f,
                footerTop,
                Color.parseColor("#FF8A00"),
                Color.parseColor("#E52325"),
                Shader.TileMode.CLAMP,
            )
        }
        canvas.drawText("CasCade", padX, footerTop + 34f, brandPaint)

        val creditPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#FFD2BC")
            textSize = if (isStory) 26f else 22f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
        }
        canvas.drawText("by Niranjan", padX, footerTop + if (isStory) 74f else 62f, creditPaint)

        // Subtle tagline right-aligned
        if (!hasMusicAge && options.includeFavouriteEra && report.eraPersonality != null) {
            val msgPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.parseColor("#CCFFE4D6")
                textSize = 24f
            }
            val layout = StaticLayout.Builder
                .obtain(report.eraPersonality.message, 0, report.eraPersonality.message.length, msgPaint, (w * 0.45f).toInt())
                .setAlignment(Layout.Alignment.ALIGN_OPPOSITE)
                .build()
            canvas.save()
            canvas.translate(w - padX - layout.width, footerTop + 10f)
            layout.draw(canvas)
            canvas.restore()
        }

        return bitmap
    }

    fun saveToGallery(
        context: Context,
        bitmap: Bitmap,
        format: WrappedCardFormat,
    ): Result<Uri> = runCatching {
        val filename = "CasCade-Wrapped-${format.name.lowercase()}-${System.currentTimeMillis()}.png"
        val resolver = context.contentResolver
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, filename)
            put(MediaStore.Images.Media.MIME_TYPE, "image/png")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/CasCade")
                put(MediaStore.Images.Media.IS_PENDING, 1)
            }
        }
        val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
            ?: error("Could not create MediaStore entry")
        resolver.openOutputStream(uri)?.use { out ->
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
        } ?: error("Could not write image")
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            values.clear()
            values.put(MediaStore.Images.Media.IS_PENDING, 0)
            resolver.update(uri, values, null, null)
        }
        uri
    }

    fun shareCard(
        context: Context,
        bitmap: Bitmap,
        format: WrappedCardFormat,
    ): Result<Uri> = runCatching {
        val sharedDir = File(context.cacheDir, "shared").apply { mkdirs() }
        val file = File(sharedDir, "cascade-wrapped-${format.name.lowercase()}-${System.currentTimeMillis()}.png")
        FileOutputStream(file).use { out ->
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
        }
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "image/png"
            putExtra(Intent.EXTRA_STREAM, uri)
            putExtra(Intent.EXTRA_TEXT, "My CasCade Wrapped on CasCade!")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(intent, "Share CasCade Wrapped").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        uri
    }
}
