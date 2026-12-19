import { storage } from '@/firebase/config'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'

export const useFirebaseStorage = () => {
  const sanitizeFileName = (fileName) => {
    return fileName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .replace(/_{2,}/g, '_')
      .toLowerCase()
  }

  const uploadFile = async (filePath, file) => {
    const pathParts = filePath.split('/')
    const fileName = pathParts[pathParts.length - 1]
    const sanitizedFileName = sanitizeFileName(fileName)


    const sanitizedPath = pathParts.slice(0, -1).join('/') + '/' + sanitizedFileName

    console.log('Uploading file to Firebase Storage:', sanitizedPath)

    const storageRef = ref(storage, sanitizedPath)

    try {
      const snapshot = await uploadBytes(storageRef, file)
      console.log('Uploaded a blob or file!', snapshot)

      const publicUrl = await getDownloadURL(snapshot.ref)

      return {
        path: sanitizedPath,
        publicUrl: publicUrl,
        fullPath: snapshot.metadata.fullPath
      }
    } catch (error) {
      console.error('Firebase upload error:', error)
      throw error
    }
  }

  const getPublicUrl = async (filePath) => {



    try {
      const storageRef = ref(storage, filePath)
      const url = await getDownloadURL(storageRef)
      return url
    } catch (error) {
      console.error('Error getting public URL:', error)
      return null
    }
  }

  return { uploadFile, getPublicUrl }
}
