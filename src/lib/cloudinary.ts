const rawCloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME ?? '';
const rawUploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? '';

const cloudName = rawCloudName.trim().replace(/^["']|["']$/g, '');
const uploadPreset = rawUploadPreset.trim().replace(/^["']|["']$/g, '');

export interface CloudinaryUploadResult {
  imageUrl: string;
  publicId: string;
}

function uploadFormDataNative(
  url: string,
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<{ secure_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.timeout = 45000;

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const percent = Math.min(
            99,
            Math.round((event.loaded / event.total) * 100)
          );
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress?.(100);
          resolve(data);
        } else {
          reject(
            new Error(
              data?.error?.message ||
                `Upload ditolak Cloudinary (HTTP ${xhr.status}).`
            )
          );
        }
      } catch {
        reject(new Error(`Respons Cloudinary tidak valid (HTTP ${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      const detail = xhr.responseText ? ` - ${xhr.responseText}` : '';
      reject(
        new Error(
          `Gagal terhubung ke Cloudinary (status ${xhr.status}${detail}). Cek koneksi atau cloud_name.`
        )
      );
    };

    xhr.ontimeout = () => {
      reject(new Error('Waktu unggah habis (45 detik). Coba pilih foto yang lebih ringan.'));
    };

    xhr.send(formData);
  });
}

export async function uploadToCloudinary(
  imageUri: string,
  mode: 'avatar' | 'product' = 'avatar',
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResult> {
  if (!cloudName || !uploadPreset) {
    throw new Error(
      'EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME atau EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET belum terbaca dari .env'
    );
  }

  const cleanUri = imageUri.split('?')[0];
  const rawExt = cleanUri.split('.').pop()?.toLowerCase() || 'jpg';
  const ext = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic'].includes(rawExt)
    ? rawExt
    : 'jpg';
  const mimeType =
    ext === 'png'
      ? 'image/png'
      : ext === 'webp'
        ? 'image/webp'
        : ext === 'avif'
          ? 'image/avif'
          : 'image/jpeg';

  const formData = new FormData();
  formData.append('upload_preset', uploadPreset);
  formData.append('file', {
    uri: imageUri,
    name: `camhub_${Date.now()}.${ext}`,
    type: mimeType,
  } as unknown as Blob);

  const data = await uploadFormDataNative(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    formData,
    onProgress
  );

  const secureUrl: string = data.secure_url;
  const publicId: string = data.public_id;

  const transform =
    mode === 'product'
      ? 'c_limit,w_600,q_auto,f_auto'
      : 'c_fill,w_400,h_400,q_auto,f_auto';

  const optimizedUrl = secureUrl.replace('/upload/', `/upload/${transform}/`);

  return {
    imageUrl: optimizedUrl,
    publicId,
  };
}

export function getCloudinaryAvatarUrl(
  url?: string | null,
  publicId?: string | null
): string | null {
  if (publicId && cloudName) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/c_scale,w_96,h_96,q_auto,f_avif/${publicId}`;
  }

  if (!url) return null;
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }

  if (url.includes('/image/upload/c_fill,w_400,h_400,q_auto,f_auto/')) {
    return url.replace(
      '/image/upload/c_fill,w_400,h_400,q_auto,f_auto/',
      '/image/upload/c_scale,w_96,h_96,q_auto,f_avif/'
    );
  }

  return url.replace(
    '/image/upload/',
    '/image/upload/c_scale,w_96,h_96,q_auto,f_avif/'
  );
}
