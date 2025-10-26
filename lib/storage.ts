import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import app from './firebase';

const storage = getStorage(app);

export async function uploadImage(file: File, path = 'listings') {
  const filename = `${path}/${Date.now()}-${file.name}`;
  const r = ref(storage, filename);
  await uploadBytes(r, file);
  return getDownloadURL(r);
}

export async function uploadImages(files: File[] | null, path = 'listings') {
  if (!files || files.length === 0) return [] as string[];
  const urls: string[] = [];
  for (const f of files) {
    const url = await uploadImage(f, path);
    urls.push(url);
  }
  return urls;
}

export default { uploadImage, uploadImages };
