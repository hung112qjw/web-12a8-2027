const MAX_WIDTH = 1600;
const MAX_TARGET_BYTES = 300 * 1024; // 300 KB theo agent.md
const ALLOWED_INPUT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Không thể đọc file ảnh này.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Không thể nén ảnh trên trình duyệt.'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

/**
 * Nén và thu nhỏ ảnh phía client bằng Canvas xuống dưới 300 KB trước khi upload Supabase Storage.
 */
export async function compressImageFile(file: File): Promise<File> {
  if (!ALLOWED_INPUT_TYPES.has(file.type)) {
    throw new Error('Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WebP.');
  }

  const img = await loadImage(file);
  const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
  let width = Math.max(1, Math.round(img.width * scale));
  let height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ nén ảnh Canvas.');
  }

  const outputType = 'image/webp';
  let quality = 0.82;
  let blob: Blob | null = null;

  for (let attempt = 0; attempt < 6; attempt++) {
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    blob = await canvasToBlob(canvas, outputType, quality);
    if (blob.size <= MAX_TARGET_BYTES) break;

    if (quality > 0.5) {
      quality = Math.max(0.45, quality - 0.12);
    } else {
      width = Math.max(640, Math.round(width * 0.82));
      height = Math.max(360, Math.round(height * 0.82));
    }
  }

  const finalBlob = blob ?? file;
  if (finalBlob.size > 2 * 1024 * 1024) {
    throw new Error('Ảnh vẫn vượt quá 2 MB sau khi nén. Vui lòng chọn ảnh nhẹ hơn.');
  }

  const safeBaseName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 48) || 'image';

  return new File([finalBlob], `${safeBaseName}.webp`, { type: outputType });
}
