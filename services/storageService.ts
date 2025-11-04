
import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

/**
 * Uploads a file to Firebase Storage and returns its download URL.
 * @param userId - The ID of the user uploading the file.
 * @param file - The file to upload.
 * @returns A promise that resolves with the public download URL of the file.
 */
export const uploadFile = async (userId: string, file: File): Promise<string> => {
    // Create a unique file path to avoid name collisions.
    const filePath = `user-files/${userId}/${Date.now()}-${file.name}`;
    const storageRef = ref(storage, filePath);

    // 'uploadBytes' handles the upload and returns a snapshot.
    const snapshot = await uploadBytes(storageRef, file);

    // Get the public URL for the uploaded file.
    const downloadURL = await getDownloadURL(snapshot.ref);

    return downloadURL;
};

/**
 * Deletes a file from Firebase Storage using its download URL.
 * @param fileUrl - The public download URL of the file to delete.
 * @returns A promise that resolves when the file is deleted.
 */
export const deleteFileByUrl = async (fileUrl: string): Promise<void> => {
    try {
        // Create a reference from the URL. This works for gs:// and https:// URLs.
        const storageRef = ref(storage, fileUrl);
        
        // Delete the file
        await deleteObject(storageRef);
    } catch (error: any) {
        // It's common for this to fail if the URL is malformed or the file doesn't exist.
        // We can choose to log this but not throw, so it doesn't break the UI flow.
        // For example, if a manual deletion happened in the Firebase console.
        if (error.code === 'storage/object-not-found') {
            console.warn(`File not found for deletion, it might have been already removed: ${fileUrl}`);
        } else {
            console.error("Error deleting file from storage:", error);
            // We won't re-throw the error to prevent the UI from showing a failure
            // if only the storage deletion part fails. The main goal (deleting the item) is done.
        }
    }
};
