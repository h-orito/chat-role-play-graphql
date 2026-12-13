// カットイン画像をアップロード前に縮小・WebP 変換し、上限サイズに収める。

// PC の発言欄 (横 1,150px 前後) で高解像度の画面でもある程度くっきり見える幅
export const CUTIN_MAX_WIDTH = 1600
// 変換前に受け付ける元画像の上限 (これより大きいとブラウザでの変換が重くなる)
export const CUTIN_SOURCE_MAX_MBYTE = 20

const QUALITIES = [0.9, 0.8, 0.7, 0.6, 0.5]
const MIN_WIDTH = 320

const toBlob = (
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality))

const loadImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })

export type ConvertedCutin = {
  file: File
  width: number
  height: number
}

/**
 * 画像を横 CUTIN_MAX_WIDTH 以下に縮めて WebP に変換し、maxBytes 以下になるまで画質・大きさを下げる。
 * WebP に書き出せないブラウザ (古い Safari など) では JPEG にする。
 * 収まらなければ null。
 */
export const convertCutinImage = async (
  source: File,
  maxBytes: number
): Promise<ConvertedCutin | null> => {
  const url = URL.createObjectURL(source)
  try {
    const img = await loadImage(url)
    let width = Math.min(img.naturalWidth, CUTIN_MAX_WIDTH)
    while (width >= MIN_WIDTH) {
      const height = Math.round((img.naturalHeight * width) / img.naturalWidth)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (ctx == null) return null
      ctx.drawImage(img, 0, 0, width, height)
      for (const quality of QUALITIES) {
        let blob = await toBlob(canvas, 'image/webp', quality)
        if (blob != null && blob.type !== 'image/webp') {
          blob = await toBlob(canvas, 'image/jpeg', quality)
        }
        if (blob != null && blob.size <= maxBytes) {
          const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
          return {
            file: new File([blob], `cutin.${ext}`, { type: blob.type }),
            width,
            height
          }
        }
      }
      width = Math.floor(width * 0.8)
    }
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}
