import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export async function uploadImage(file: File): Promise<string> {
  // Create a unique filename using timestamp and original name
  const timestamp = Date.now();
  const fileName = `${timestamp}_${file.name}`;
  const storageRef = ref(storage, `items/${fileName}`);

  // Upload the file
  await uploadBytes(storageRef, file);

  // Get the download URL
  const url = await getDownloadURL(storageRef);
  return url;
}

export async function uploadImages(files: File[]): Promise<string[]> {
  const uploadPromises = files.map(file => uploadImage(file));
  return Promise.all(uploadPromises);
}