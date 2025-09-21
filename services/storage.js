import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './firebase';

// Uploader un fichier
export const uploadFile = async (fileUri, path) => {
  try {
    const response = await fetch(fileUri);
    const blob = await response.blob();
    
    const fileRef = ref(storage, path);
    await uploadBytes(fileRef, blob);
    
    const downloadURL = await getDownloadURL(fileRef);
    return { success: true, url: downloadURL };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Supprimer un fichier
export const deleteFile = async (path) => {
  try {
    const fileRef = ref(storage, path);
    await deleteObject(fileRef);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Uploader une image de profil
export const uploadProfileImage = async (userId, imageUri) => {
  const path = `profileImages/${userId}`;
  return await uploadFile(imageUri, path);
};

// Supprimer une image de profil
export const deleteProfileImage = async (userId) => {
  const path = `profileImages/${userId}`;
  return await deleteFile(path);
};