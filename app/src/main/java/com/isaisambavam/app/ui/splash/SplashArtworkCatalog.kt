package com.isaisambavam.app.ui.splash

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

internal enum class CoverMotif {
    VINYL,
    WAVEFORM,
    NOTES,
    ORBIT,
    SUNBURST,
}

internal data class SplashAlbumCardSpec(
    val title: String,
    val tag: String,
    val startColor: Int,
    val endColor: Int,
    val accentColor: Int,
    val motif: CoverMotif,
)

/**
 * Bundled, 100% offline original abstract album artwork specs for all three splash rows.
 */
internal object SplashArtworkCatalog {

    val rowOneCategories = listOf("Melody", "Beats", "Chill", "Love", "Classics")
    val rowTwoCategories = listOf("Tamil", "Lo-Fi", "Vibes", "Repeat", "Favourites")
    val rowThreeCategories = listOf("Night", "Retro", "Mood", "Music", "Daily")

    val rowOne: List<SplashAlbumCardSpec> = listOf(
        SplashAlbumCardSpec("Melody", "ACOUSTIC", 0xFFFF6B35.toInt(), 0xFFD62828.toInt(), 0xFFFFD166.toInt(), CoverMotif.VINYL),
        SplashAlbumCardSpec("Beats", "BASS LAB", 0xFF1F1A38.toInt(), 0xFFE5383B.toInt(), 0xFFFF9F1C.toInt(), CoverMotif.WAVEFORM),
        SplashAlbumCardSpec("Chill", "DOWNTEMPO", 0xFF0F4C5C.toInt(), 0xFF2EC4B6.toInt(), 0xFFFFE5B4.toInt(), CoverMotif.ORBIT),
        SplashAlbumCardSpec("Love", "VELVET", 0xFFC9184A.toInt(), 0xFFFF758F.toInt(), 0xFFFFF0F3.toInt(), CoverMotif.SUNBURST),
        SplashAlbumCardSpec("Classics", "GOLD VINYL", 0xFF3D2614.toInt(), 0xFFD97706.toInt(), 0xFFFDE68A.toInt(), CoverMotif.VINYL),
    )

    val rowTwo: List<SplashAlbumCardSpec> = listOf(
        SplashAlbumCardSpec("Tamil", "ISAI HITS", 0xFFFF5400.toInt(), 0xFF9B111E.toInt(), 0xFFFFBE0B.toInt(), CoverMotif.NOTES),
        SplashAlbumCardSpec("Lo-Fi", "TAPE DECK", 0xFF2B2D42.toInt(), 0xFF5C6B73.toInt(), 0xFFFF9F68.toInt(), CoverMotif.ORBIT),
        SplashAlbumCardSpec("Vibes", "SUNSET", 0xFFF72585.toInt(), 0xFFFF8800.toInt(), 0xFFFFFFFF.toInt(), CoverMotif.SUNBURST),
        SplashAlbumCardSpec("Repeat", "STUDIO MIX", 0xFF4A154B.toInt(), 0xFFE63946.toInt(), 0xFFFFB703.toInt(), CoverMotif.WAVEFORM),
        SplashAlbumCardSpec("Favourites", "CURATED", 0xFF9E1946.toInt(), 0xFFFF6B00.toInt(), 0xFFFFF3E0.toInt(), CoverMotif.NOTES),
    )

    val rowThree: List<SplashAlbumCardSpec> = listOf(
        SplashAlbumCardSpec("Night", "MIDNIGHT", 0xFF0B132B.toInt(), 0xFF3A0CA3.toInt(), 0xFFFF7A59.toInt(), CoverMotif.ORBIT),
        SplashAlbumCardSpec("Retro", "80S FM", 0xFFBB3E03.toInt(), 0xFFEE9B00.toInt(), 0xFFFFF8E7.toInt(), CoverMotif.VINYL),
        SplashAlbumCardSpec("Mood", "AMBIENT", 0xFF540B0E.toInt(), 0xFFE09F3E.toInt(), 0xFFFFF3B0.toInt(), CoverMotif.SUNBURST),
        SplashAlbumCardSpec("Music", "PURE SOUND", 0xFFE52325.toInt(), 0xFFFF8A00.toInt(), 0xFFFFFFFF.toInt(), CoverMotif.WAVEFORM),
        SplashAlbumCardSpec("Daily", "FRESH PICK", 0xFF1B4332.toInt(), 0xFFFF7B00.toInt(), 0xFFFFF8F3.toInt(), CoverMotif.NOTES),
    )

    /**
     * Renders one offline album cover into a compact GPU-friendly bitmap so scrolling
     * draws a single textured quad per card with zero per-frame allocations.
     */
    fun renderCoverBitmap(spec: SplashAlbumCardSpec, sizePx: Int = 224): ImageBitmap {
        val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val w = sizePx.toFloat()
        val h = sizePx.toFloat()

        // Base diagonal cover gradient
        val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f, 0f, w, h,
                spec.startColor, spec.endColor,
                Shader.TileMode.CLAMP,
            )
        }
        canvas.drawRect(0f, 0f, w, h, bgPaint)

        // Atmospheric radial highlight
        val glowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = RadialGradient(
                w * 0.72f, h * 0.28f, w * 0.75f,
                intArrayOf((spec.accentColor and 0x00FFFFFF) or 0x55000000, 0x00000000),
                floatArrayOf(0f, 1f),
                Shader.TileMode.CLAMP,
            )
        }
        canvas.drawRect(0f, 0f, w, h, glowPaint)

        // Motif artwork
        drawMotif(canvas, spec, w, h)

        // Bottom contrast legibility scrim
        val scrimPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f, h * 0.48f, 0f, h,
                0x00000000, 0xA6080402.toInt(),
                Shader.TileMode.CLAMP,
            )
        }
        canvas.drawRect(0f, h * 0.48f, w, h, scrimPaint)

        // Top subtle vinyl edge sheen
        val rimPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = 0x38FFFFFF
            style = Paint.Style.STROKE
            strokeWidth = w * 0.012f
        }
        canvas.drawRect(w * 0.006f, w * 0.006f, w - w * 0.006f, h - w * 0.006f, rimPaint)

        // Top-left mini catalog tag
        val tagPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = 0xCCFFFFFF.toInt()
            textSize = w * 0.068f
            letterSpacing = 0.14f
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        }
        canvas.drawText(spec.tag, w * 0.09f, h * 0.15f, tagPaint)

        // Category title anchored bottom-left like an album sleeve
        val titlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = 0xFFFFFFFF.toInt()
            textSize = w * 0.135f
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        }
        canvas.drawText(spec.title, w * 0.09f, h * 0.88f, titlePaint)

        return bmp.asImageBitmap()
    }

    private fun drawMotif(canvas: Canvas, spec: SplashAlbumCardSpec, w: Float, h: Float) {
        val accentStroke = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = (spec.accentColor and 0x00FFFFFF) or 0xCC000000.toInt()
            style = Paint.Style.STROKE
            strokeCap = Paint.Cap.ROUND
        }
        val accentFill = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = (spec.accentColor and 0x00FFFFFF) or 0xD9000000.toInt()
            style = Paint.Style.FILL
        }

        when (spec.motif) {
            CoverMotif.VINYL -> {
                val cx = w * 0.60f
                val cy = h * 0.45f
                val discPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xAA111114.toInt() }
                canvas.drawCircle(cx, cy, w * 0.28f, discPaint)
                accentStroke.strokeWidth = w * 0.012f
                accentStroke.alpha = 110
                canvas.drawCircle(cx, cy, w * 0.22f, accentStroke)
                canvas.drawCircle(cx, cy, w * 0.16f, accentStroke)
                canvas.drawCircle(cx, cy, w * 0.095f, accentFill)
                val spindle = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFF141010.toInt() }
                canvas.drawCircle(cx, cy, w * 0.028f, spindle)
            }

            CoverMotif.WAVEFORM -> {
                val heights = floatArrayOf(0.14f, 0.26f, 0.38f, 0.30f, 0.42f, 0.24f, 0.15f)
                val barW = w * 0.052f
                val gap = w * 0.036f
                val totalW = heights.size * barW + (heights.size - 1) * gap
                var x = (w - totalW) * 0.56f
                val centerY = h * 0.45f
                heights.forEach { frac ->
                    val bh = h * frac
                    val rect = RectF(x, centerY - bh / 2f, x + barW, centerY + bh / 2f)
                    canvas.drawRoundRect(rect, barW / 2f, barW / 2f, accentFill)
                    x += barW + gap
                }
            }

            CoverMotif.NOTES -> {
                // Stylized double eighth-note graphic
                val leftX = w * 0.44f
                val rightX = w * 0.68f
                val headY1 = h * 0.54f
                val headY2 = h * 0.48f
                canvas.drawOval(RectF(leftX - w * 0.07f, headY1 - w * 0.045f, leftX + w * 0.05f, headY1 + w * 0.045f), accentFill)
                canvas.drawOval(RectF(rightX - w * 0.07f, headY2 - w * 0.045f, rightX + w * 0.05f, headY2 + w * 0.045f), accentFill)
                accentStroke.strokeWidth = w * 0.028f
                canvas.drawLine(leftX + w * 0.038f, headY1, leftX + w * 0.038f, h * 0.26f, accentStroke)
                canvas.drawLine(rightX + w * 0.038f, headY2, rightX + w * 0.038f, h * 0.21f, accentStroke)
                val beam = Path().apply {
                    moveTo(leftX + w * 0.025f, h * 0.26f)
                    lineTo(rightX + w * 0.052f, h * 0.21f)
                    lineTo(rightX + w * 0.052f, h * 0.27f)
                    lineTo(leftX + w * 0.025f, h * 0.32f)
                    close()
                }
                canvas.drawPath(beam, accentFill)
            }

            CoverMotif.ORBIT -> {
                val cx = w * 0.56f
                val cy = h * 0.44f
                accentStroke.strokeWidth = w * 0.018f
                accentStroke.alpha = 185
                canvas.drawCircle(cx, cy, w * 0.23f, accentStroke)
                accentStroke.alpha = 120
                canvas.drawCircle(cx, cy, w * 0.14f, accentStroke)
                canvas.drawCircle(cx, cy, w * 0.06f, accentFill)
                canvas.drawCircle(cx + w * 0.165f, cy - w * 0.16f, w * 0.026f, accentFill)
            }

            CoverMotif.SUNBURST -> {
                val cx = w * 0.58f
                val cy = h * 0.44f
                accentStroke.strokeWidth = w * 0.016f
                accentStroke.alpha = 150
                for (i in 0 until 8) {
                    val rad = (i * 45.0) * PI / 180.0
                    val r1 = w * 0.11f
                    val r2 = w * 0.25f
                    canvas.drawLine(
                        cx + (r1 * cos(rad)).toFloat(),
                        cy + (r1 * sin(rad)).toFloat(),
                        cx + (r2 * cos(rad)).toFloat(),
                        cy + (r2 * sin(rad)).toFloat(),
                        accentStroke,
                    )
                }
                canvas.drawCircle(cx, cy, w * 0.08f, accentFill)
            }
        }
    }
}
