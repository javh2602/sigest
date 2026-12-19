import { ref } from 'vue'

export const useCloudinaryUpload = () => {
  const isUploading = ref(false)
  const uploadError = ref('')

  const uploadImage = async (file) => {
    isUploading.value = true
    uploadError.value = ''
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
    const folder = import.meta.env.VITE_CLOUDINARY_FOLDER || ''
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', uploadPreset)
    if (folder) formData.append('folder', folder)
    try {
      const res = await fetch(url, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error?.message || 'Error al subir imagen')
      return data.secure_url
    } catch (err) {
      uploadError.value = err.message || 'Error al subir imagen'
      throw err
    } finally {
      isUploading.value = false
    }
  }

  return { uploadImage, isUploading, uploadError }
}
