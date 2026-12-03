import { t } from '../i18n'
import { ApiError } from '~/services/api/client'

/**
 * Envio da foto de perfil.
 *
 * Para poupar dados móveis e o servidor, a imagem é reduzida no aparelho (lado maior até 1024 px, WebP ou JPEG) antes do
 * envio: uma foto de câmera de 6 MB vira ~100 KB. O servidor valida e reprocessa de qualquer forma (é a fonte da verdade);
 * esta etapa é só otimização. Respeita a orientação EXIF da câmera ao redesenhar.
 */

async function decode(file: Blob): Promise<{ source: CanvasImageSource, width: number, height: number, close: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() }
    }
    catch { /* cai no <img> abaixo (ex.: navegadores sem a opção) */ }
  }
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.decoding = 'async'
    image.src = url
    await image.decode()
    return { source: image, width: image.naturalWidth, height: image.naturalHeight, close: () => URL.revokeObjectURL(url) }
  }
  catch (error) {
    URL.revokeObjectURL(url)
    throw error
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(resolve, type, quality))
}

/** Reduz a imagem no aparelho. Se algo falhar, devolve o original e deixa o servidor decidir. */
export async function shrinkImage(file: File): Promise<Blob> {
  try {
    const image = await decode(file)
    try {
      const { width, height } = scaleToFit(image.width, image.height)
      const alreadySmall = width === image.width && height === image.height && file.size <= 400 * 1024
      if (alreadySmall) return file
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d')?.drawImage(image.source, 0, 0, width, height)
      const blob = (await toBlob(canvas, 'image/webp', 0.85)) ?? (await toBlob(canvas, 'image/jpeg', 0.88))
      return blob && blob.size < file.size ? blob : file
    }
    finally {
      image.close()
    }
  }
  catch {
    return file
  }
}

export function useAvatarUpload() {
  const api = useApi()
  const auth = useAuthStore()
  const notifications = useNotificationsStore()

  const upload = useAction(async (file: File) => {
    if (!file.type.startsWith('image/')) throw new ApiError(0, 'invalid_file', t('Escolha um arquivo de imagem (JPEG, PNG ou WebP).'))
    const blob = await shrinkImage(file)
    if (blob.size > AVATAR_MAX_BYTES) throw new ApiError(0, 'too_large', t('A foto é grande demais. O limite é de 5 MB.'))
    auth.user = await api.auth.uploadAvatar(blob)
    notifications.notify(t('Foto de perfil atualizada.'), 'success')
  }, { notifyError: true })

  const remove = useAction(async () => {
    auth.user = await api.auth.removeAvatar()
    notifications.notify(t('Foto de perfil removida.'), 'info')
  }, { notifyError: true })

  return { upload, remove, pending: computed(() => upload.pending.value || remove.pending.value) }
}
