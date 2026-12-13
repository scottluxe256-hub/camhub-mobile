package com.camhub.app.logics.auth

import android.util.Base64
import org.json.JSONObject

enum class AuthView {
    LOGIN,
    REGISTER,
    OTP,
    RESET
}

data class AuthBannerContent(
    val title: String,
    val desc: String
)

val AUTH_VIEW_CONTENT: Map<AuthView, AuthBannerContent> = mapOf(
    AuthView.LOGIN to AuthBannerContent(
        title = "Akses Semua Alat Produksi.",
        desc = "Masuk untuk mulai meminjam kamera, lensa, dan kelengkapan lab lainnya."
    ),
    AuthView.REGISTER to AuthBannerContent(
        title = "Bergabung dengan CamHub.",
        desc = "Daftarkan data dirimu sebagai siswa untuk mulai menggunakan fasilitas lab."
    ),
    AuthView.OTP to AuthBannerContent(
        title = "Verifikasi Kode OTP.",
        desc = "Masukkan 6 digit kode rahasia yang baru saja kami kirim ke kotak masuk emailmu."
    ),
    AuthView.RESET to AuthBannerContent(
        title = "Buat Sandi Baru.",
        desc = "Verifikasi berhasil! Sekarang buat kata sandi baru yang kuat dan mudah diingat."
    )
)

private val EMAIL_REGEX = Regex("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")

fun isValidEmail(email: String): Boolean = EMAIL_REGEX.matches(email.trim())

fun getAuthErrorMessage(err: Throwable, fallback: String): String {
    val raw = err.message?.trim().orEmpty()
    if (raw.isEmpty()) return fallback

    val lower = raw.lowercase()
    return when {
        lower.contains("invalid login credentials") -> "Email atau kata sandi yang kamu masukkan salah."
        lower.contains("user already registered") -> "Email ini sudah terdaftar. Silakan langsung masuk."
        lower.contains("rate limit") -> "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi."
        lower.contains("network") || lower.contains("unable to resolve host") ->
            "Koneksi internet terputus. Periksa jaringanmu lalu coba lagi."
        else -> raw
    }
}

fun extractEmailFromGoogleJwt(token: String): String? {
    return try {
        val parts = token.split(".")
        if (parts.size < 2) return null
        val decodedBytes = Base64.decode(parts[1], Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
        val payload = JSONObject(String(decodedBytes, Charsets.UTF_8))
        payload.optString("email").takeIf { it.isNotBlank() }?.trim()?.lowercase()
    } catch (_: Exception) {
        null
    }
}
