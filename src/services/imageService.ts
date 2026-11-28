import { FotoDokumentasiKegiatan } from '../types';
import { isSafeImageDataUrl } from './securityService';

const MAX_DATA_URL_LENGTH = 11000; // ~8 KB agar muat beberapa foto dalam batas 50.000 karakter sel Google Sheet

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Format gambar tidak dapat dibaca.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file foto.'));
    reader.readAsDataURL(file);
  });
}

export async function compressDocumentationPhoto(
  file: File
): Promise<FotoDokumentasiKegiatan> {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error(`File "${file.name}" bukan gambar yang valid.`);
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  const attempts = [
    { maxDim: 480, quality: 0.65 },
    { maxDim: 420, quality: 0.55 },
    { maxDim: 360, quality: 0.45 },
    { maxDim: 300, quality: 0.36 },
    { maxDim: 240, quality: 0.3 }
  ];

  let finalDataUrl = '';
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar kanvas.');
  }

  for (const attempt of attempts) {
    const scale = Math.min(1, attempt.maxDim / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || attempt.maxDim) * scale));
    const height = Math.max(1, Math.round((img.height || attempt.maxDim) * scale));

    canvas.width = width;
    canvas.height = height;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const candidate = canvas.toDataURL('image/jpeg', attempt.quality);
    finalDataUrl = candidate;
    if (candidate.length <= MAX_DATA_URL_LENGTH) {
      break;
    }
  }

  if (!isSafeImageDataUrl(finalDataUrl)) {
    throw new Error(`Gagal memproses foto "${file.name}". Gunakan format JPG atau PNG.`);
  }

  return {
    id: `FOTO-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    namaFile: file.name || 'dokumentasi.jpg',
    dataUrl: finalDataUrl,
    uploadedAt: new Date().toISOString()
  };
}
