const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME ?? '';
const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? '';

export interface CloudinaryUploadResult {
  imageUrl: string;
  publicId: string;
}

export async function uploadToCloudinary(
  imageUri: string,
  mode: 'avatar' | 'product' = 'avatar'
): Promise<CloudinaryUploadResult> {
  if (!cloudName || !uploadPreset) {
    throw new Error(
      'EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME atau EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET belum diisi di .env'
    );
  }

  const cleanUri = imageUri.split('?')[0];
  const rawExt = cleanUri.split('.').pop()?.toLowerCase() || 'jpg';
  const ext = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic'].includes(rawExt) ? rawExt : 'jpg';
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

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
    headers: {
      Accept: 'application/json',
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || 'Gagal mengunggah foto ke Cloudinary.');
  }

  const secureUrl: string = data.secure_url;
  const publicId: string = data.public_id;

  const transform =
    mode === 'product' ? 'c_limit,w_600,q_auto,f_auto' : 'c_fill,w_400,h_400,q_auto,f_auto';

  const optimizedUrl = secureUrl.replace('/upload/', `/upload/${transform}/`);

  return {
    imageUrl: optimizedUrl,
    publicId,
  };
}

export function getCloudinaryAvatarUrl(url?: string | null, publicId?: string | null): string | null {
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

  return url.replace('/image/upload/', '/image/upload/c_scale,w_96,h_96,q_auto,f_avif/');
}
