import { supabase } from './supabaseClient'

const BUCKET = 'product_images'

export const uploadProductImage = async (file) => {
  if (!file) {
    throw new Error('No file selected')
  }

  console.log('[Image Upload] Starting upload for:', file.name, 'Size:', file.size, 'Type:', file.type)

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    const error = `Only JPEG, PNG, WebP, and GIF images are allowed. Got: ${file.type}`
    console.error('[Image Upload] Invalid file type:', error)
    throw new Error(error)
  }

  if (file.size > 5 * 1024 * 1024) {
    const error = `Image must be smaller than 5 MB. Got: ${(file.size / 1024 / 1024).toFixed(2)} MB`
    console.error('[Image Upload] File too large:', error)
    throw new Error(error)
  }

  const trimmedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
  const fileName = `${Date.now()}-${trimmedName}`

  console.log('[Image Upload] Uploading to bucket:', BUCKET, 'as:', fileName)

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, file, { cacheControl: '3600', upsert: false })

  if (uploadError) {
    console.error('[Image Upload] Upload failed:', uploadError)
    
    // Provide user-friendly error messages
    if (uploadError.message?.includes('bucket not found')) {
      throw new Error(`Storage bucket "${BUCKET}" does not exist. Please create it in Supabase dashboard → Storage.`)
    }
    if (uploadError.message?.includes('permission denied') || uploadError.message?.includes('policies')) {
      throw new Error('Permission denied. Check that storage bucket policies are configured correctly.')
    }
    if (uploadError.message?.includes('unauthorized')) {
      throw new Error('Not authenticated. Please log in to upload images.')
    }
    
    throw new Error(`Upload failed: ${uploadError.message}`)
  }

  console.log('[Image Upload] File uploaded successfully. Getting public URL...')

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName)
  
  if (!data?.publicUrl) {
    console.error('[Image Upload] Failed to get public URL')
    throw new Error('Failed to get public URL for uploaded image')
  }

  console.log('[Image Upload] Upload complete. URL:', data.publicUrl)
  return data.publicUrl
}

export const deleteProductImage = async (imageUrl) => {
  if (!imageUrl || !imageUrl.includes(BUCKET)) {
    console.log('[Image Delete] Skipping non-bucket image:', imageUrl)
    return
  }

  const fileName = imageUrl.split('/').pop()
  if (!fileName) {
    console.warn('[Image Delete] Could not extract filename from URL:', imageUrl)
    return
  }

  console.log('[Image Delete] Deleting from bucket:', BUCKET, 'file:', fileName)

  try {
    await supabase.storage.from(BUCKET).remove([fileName])
    console.log('[Image Delete] Successfully deleted:', fileName)
  } catch (error) {
    console.error('[Image Delete] Failed to delete:', error)
  }
}
