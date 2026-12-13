package com.camhub.app.data.remote

import android.content.Context
import android.net.Uri
import com.camhub.app.BuildConfig
import io.ktor.client.HttpClient
import io.ktor.client.engine.okhttp.OkHttp
import io.ktor.client.request.forms.formData
import io.ktor.client.request.forms.submitFormWithBinaryData
import io.ktor.client.statement.bodyAsText
import io.ktor.http.Headers
import io.ktor.http.HttpHeaders
import io.ktor.http.isSuccess
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

data class CloudinaryUploadResult(
    val imageUrl: String,
    val publicId: String
)

object CloudinaryUploader {

    private val httpClient by lazy { HttpClient(OkHttp) }
    private val json by lazy { Json { ignoreUnknownKeys = true } }

    suspend fun uploadImage(
        context: Context,
        imageUri: Uri,
        mode: String = "avatar"
    ): CloudinaryUploadResult = withContext(Dispatchers.IO) {
        val cloudName = BuildConfig.CLOUDINARY_CLOUD_NAME
        val uploadPreset = BuildConfig.CLOUDINARY_UPLOAD_PRESET

        if (cloudName.isBlank() || uploadPreset.isBlank()) {
            throw IllegalStateException(
                "CLOUDINARY_CLOUD_NAME atau CLOUDINARY_UPLOAD_PRESET belum terpasang di GitHub Secrets."
            )
        }

        val mimeType = context.contentResolver.getType(imageUri) ?: "image/jpeg"
        val extension = when {
            mimeType.contains("png") -> "png"
            mimeType.contains("webp") -> "webp"
            mimeType.contains("avif") -> "avif"
            else -> "jpg"
        }

        val bytes = context.contentResolver.openInputStream(imageUri)?.use { it.readBytes() }
            ?: throw IllegalStateException("Gagal membaca file gambar dari perangkat.")

        val response = httpClient.submitFormWithBinaryData(
            url = "https://api.cloudinary.com/v1_1/$cloudName/image/upload",
            formData = formData {
                append("upload_preset", uploadPreset)
                append(
                    key = "file",
                    value = bytes,
                    headers = Headers.build {
                        append(HttpHeaders.ContentType, mimeType)
                        append(HttpHeaders.ContentDisposition, "filename=\"upload_${System.currentTimeMillis()}.$extension\"")
                    }
                )
            }
        )

        val responseBody = response.bodyAsText()
        val parsedJson = json.parseToJsonElement(responseBody).jsonObject

        if (!response.status.isSuccess()) {
            val errMsg = parsedJson["error"]?.jsonObject?.get("message")?.jsonPrimitive?.content
                ?: "Gagal mengunggah foto ke Cloudinary."
            throw IllegalStateException(errMsg)
        }

        val secureUrl = parsedJson["secure_url"]?.jsonPrimitive?.content
            ?: throw IllegalStateException("URL gambar dari Cloudinary tidak ditemukan.")
        val publicId = parsedJson["public_id"]?.jsonPrimitive?.content
            ?: throw IllegalStateException("Public ID dari Cloudinary tidak ditemukan.")

        val transform = if (mode == "product") {
            "c_limit,w_600,q_auto,f_auto"
        } else {
            "c_fill,w_400,h_400,q_auto,f_auto"
        }

        val optimizedUrl = secureUrl.replace("/upload/", "/upload/$transform/")

        CloudinaryUploadResult(
            imageUrl = optimizedUrl,
            publicId = publicId
        )
    }

    fun getCloudinaryAvatarUrl(url: String?, publicId: String?): String? {
        val cloudName = BuildConfig.CLOUDINARY_CLOUD_NAME

        if (!publicId.isNullOrBlank() && cloudName.isNotBlank()) {
            return "https://res.cloudinary.com/$cloudName/image/upload/c_scale,w_96,h_96,q_auto,f_avif/$publicId"
        }

        if (url.isNullOrBlank()) return null
        if (!url.contains("res.cloudinary.com") || !url.contains("/image/upload/")) {
            return url
        }

        if (url.contains("/image/upload/c_fill,w_400,h_400,q_auto,f_auto/")) {
            return url.replace(
                "/image/upload/c_fill,w_400,h_400,q_auto,f_auto/",
                "/image/upload/c_scale,w_96,h_96,q_auto,f_avif/"
            )
        }

        return url.replace(
            "/image/upload/",
            "/image/upload/c_scale,w_96,h_96,q_auto,f_avif/"
        )
    }
}
