import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const bucket = import.meta.env.VITE_SUPABASE_BUCKET

const supabase = createClient(supabaseUrl, supabaseKey)

export const useSupabaseStorage = () => {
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

    console.log('Uploading file to:', sanitizedPath)

    const { data, error } = await supabase
      .storage
      .from(bucket)
      .upload(sanitizedPath, file, {
        upsert: true,
        contentType: file.type || 'application/pdf'
      })

    if (error) {
      console.error('Supabase upload error:', error)
      throw error
    }

    return { ...data, path: sanitizedPath }
  }

  const getPublicUrl = (filePath) => {
    const { data } = supabase
      .storage
      .from(bucket)
      .getPublicUrl(filePath)
    return data.publicUrl
  }

  return { uploadFile, getPublicUrl }
}
