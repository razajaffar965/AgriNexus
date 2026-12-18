export interface ImageValidationResult {
  ok: boolean
  errorKey: 'invalid_format' | 'min_10mb_note' | null
}

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_FILE_SIZE = 8 * 1024 * 1024 // 8 MB

export function validateImageFile(file: File): ImageValidationResult {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return { ok: false, errorKey: 'invalid_format' }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, errorKey: 'min_10mb_note' }
  }
  return { ok: true, errorKey: null }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}
