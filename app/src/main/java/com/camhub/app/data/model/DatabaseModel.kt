package com.camhub.app.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class ProfileItem(
    val id: String,
    @SerialName("nama_lengkap") val namaLengkap: String? = null,
    val nis: String? = null,
    val kelas: String? = null,
    val role: String = "siswa",
    @SerialName("admin_pin") val adminPin: String? = null,
    @SerialName("foto_url") val fotoUrl: String? = null,
    @SerialName("foto_public_id") val fotoPublicId: String? = null
)

@Serializable
data class CameraItem(
    val id: String = "",
    @SerialName("nama_barang") val namaBarang: String,
    val tipe: String? = null,
    @SerialName("kode_inventaris") val kodeInventaris: String,
    val kondisi: String? = null,
    val status: String = "Tersedia",
    val stok: Int = 1,
    @SerialName("isi_paket") val isiPaket: List<String>? = null,
    @SerialName("image_url") val imageUrl: String? = null,
    @SerialName("image_public_id") val imagePublicId: String? = null,
    @SerialName("created_at") val createdAt: String = ""
)

@Serializable
data class BorrowRequestItem(
    val id: String = "",
    @SerialName("user_id") val userId: String,
    @SerialName("camera_id") val cameraId: String,
    @SerialName("tanggal_pinjam") val tanggalPinjam: String,
    @SerialName("jam_mulai") val jamMulai: String,
    @SerialName("jam_selesai") val jamSelesai: String,
    @SerialName("rencana_kembali") val rencanaKembali: String,
    @SerialName("tanggal_dikembalikan") val tanggalDikembalikan: String? = null,
    @SerialName("alasan_pinjam") val alasanPinjam: String,
    @SerialName("status_request") val statusRequest: String = "Pending",
    @SerialName("catatan_admin") val catatanAdmin: String? = null,
    @SerialName("notif_10m_sent") val notif10mSent: Boolean = false,
    @SerialName("notif_expired_sent") val notifExpiredSent: Boolean = false,
    @SerialName("notif_final_warning_sent") val notifFinalWarningSent: Boolean = false,
    @SerialName("created_at") val createdAt: String = ""
)

@Serializable
data class FeedbackItem(
    val id: String = "",
    @SerialName("user_id") val userId: String,
    val pesan: String,
    @SerialName("created_at") val createdAt: String = ""
)

@Serializable
data class StudioSettingItem(
    val id: Int = 1,
    @SerialName("jam_buka") val jamBuka: String = "07:00",
    @SerialName("jam_tutup") val jamTutup: String = "16:00",
    @SerialName("istirahat_mulai") val istirahatMulai: String = "12:00",
    @SerialName("istirahat_selesai") val istirahatSelesai: String = "13:00",
    @SerialName("tutup_sementara_tanggal") val tutupSementaraTanggal: String? = null,
    @SerialName("alasan_tutup") val alasanTutup: String? = null,
    @SerialName("updated_at") val updatedAt: String = "",
    @SerialName("updated_by") val updatedBy: String? = null
)

@Serializable
data class CheckAuthProviderParams(
    @SerialName("p_email") val pEmail: String
)
