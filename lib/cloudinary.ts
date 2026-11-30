// Server only. Replaces multer + multer-storage-cloudinary
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const OPTIONS = {
  profile: { folder: 'futo-services/profiles', transformation: [{ width: 400, height: 400, crop: 'fill' }] },
  gallery: { folder: 'futo-services/gallery', transformation: [{ width: 800, height: 600, crop: 'fill' }] },
};

const MAX_BYTES = 4 * 1024 * 1024; // Vercel rejects request bodies over ~4.5 MB anyway

export function checkImage(file: File): string | null {
  if (!['image/jpeg', 'image/png'].includes(file.type)) return 'Only JPG and PNG images are allowed';
  if (file.size > MAX_BYTES) return 'Image must be under 4 MB';
  return null;
}

export async function uploadImage(file: File, kind: keyof typeof OPTIONS): Promise<UploadApiResponse> {
  const buffer = Buffer.from(await file.arrayBuffer());
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(OPTIONS[kind], (err, result) => {
        if (err || !result) return reject(err ?? new Error('Upload failed'));
        resolve(result);
      })
      .end(buffer);
  });
}

// "…/upload/v123/futo-services/gallery/abc.jpg" → "futo-services/gallery/abc"
export function publicIdFromUrl(url: string) {
  return url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-z0-9]+$/i)?.[1] ?? null;
}

export { cloudinary };
