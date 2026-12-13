import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("org.jetbrains.kotlin.plugin.serialization")
}

val localProps = Properties().apply {
    val file = rootProject.file("local.properties")
    if (file.exists()) file.inputStream().use { load(it) }
}

fun getConfigValue(key: String): String {
    return System.getenv(key) ?: localProps.getProperty(key) ?: ""
}

android {
    namespace = "com.camhub.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.camhub.app"
        minSdk = 29
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        ndk {
            abiFilters += listOf("arm64-v8a")
        }

        buildConfigField("String", "SUPABASE_URL", "\"${getConfigValue("SUPABASE_URL")}\"")
        buildConfigField("String", "SUPABASE_ANON_KEY", "\"${getConfigValue("SUPABASE_ANON_KEY")}\"")
        buildConfigField("String", "GOOGLE_WEB_CLIENT_ID", "\"${getConfigValue("GOOGLE_WEB_CLIENT_ID")}\"")
        buildConfigField("String", "CLOUDINARY_CLOUD_NAME", "\"${getConfigValue("CLOUDINARY_CLOUD_NAME")}\"")
        buildConfigField("String", "CLOUDINARY_UPLOAD_PRESET", "\"${getConfigValue("CLOUDINARY_UPLOAD_PRESET")}\"")
    }

    signingConfigs {
        create("camhubKey") {
            val keystoreFile = rootProject.file("camhub.jks")
            if (keystoreFile.exists()) {
                storeFile = keystoreFile
                storePassword = getConfigValue("KEYSTORE_PASSWORD").ifEmpty { "camhub2026" }
                keyAlias = getConfigValue("KEY_ALIAS").ifEmpty { "camhub" }
                keyPassword = getConfigValue("KEY_PASSWORD").ifEmpty { "camhub2026" }
            }
        }
    }

    buildTypes {
        debug {
            val keystoreFile = rootProject.file("camhub.jks")
            if (keystoreFile.exists()) {
                signingConfig = signingConfigs.getByName("camhubKey")
            }
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            val keystoreFile = rootProject.file("camhub.jks")
            if (keystoreFile.exists()) {
                signingConfig = signingConfigs.getByName("camhubKey")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_21
        targetCompatibility = JavaVersion.VERSION_21
    }

    kotlinOptions {
        jvmTarget = "21"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    // Core & Lifecycle
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.activity:activity-compose:1.10.1")

    // Jetpack Compose BOM + Material 3
    val composeBom = platform("androidx.compose:compose-bom:2025.02.00")
    implementation(composeBom)
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.8.8")
    debugImplementation("androidx.compose.ui:ui-tooling")

    // Glide + Compose + Decoder AVIF (Cloudinary)
    implementation("com.github.bumptech.glide:glide:4.16.0")
    implementation("com.github.bumptech.glide:compose:1.0.0-beta01")
    implementation("com.github.bumptech.glide:avif-integration:4.16.0")

    // Media3 ExoPlayer (Video Intro AV1)
    implementation("androidx.media3:media3-exoplayer:1.6.0")
    implementation("androidx.media3:media3-ui:1.6.0")

    // Supabase-kt (Auth, Postgrest, Realtime) + Ktor OkHttp
    implementation(platform("io.github.jan-tennert.supabase:bom:3.1.2"))
    implementation("io.github.jan-tennert.supabase:postgrest-kt")
    implementation("io.github.jan-tennert.supabase:auth-kt")
    implementation("io.github.jan-tennert.supabase:realtime-kt")
    implementation("io.ktor:ktor-client-okhttp:3.1.1")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.8.0")

    // Login Google Native (Credential Manager)
    implementation("androidx.credentials:credentials:1.5.0")
    implementation("androidx.credentials:credentials-play-services-auth:1.5.0")
    implementation("com.google.android.libraries.identity.googleid:googleid:1.1.1")

    // Generator Barcode CODE128 (untuk Struk Digital Peminjaman)
    implementation("com.google.zxing:core:3.5.3")
}
