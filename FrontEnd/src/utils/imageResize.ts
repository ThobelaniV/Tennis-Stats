// Reads an image file and returns a downscaled JPEG data URL. Player photos are
// sent to the backend as a string, so keeping them small (max edge ~512px)
// avoids multi-megabyte payloads while still looking fine at display sizes.
export function fileToResizedDataUrl(file: File, maxEdge = 512): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onerror = () => reject(reader.error ?? new Error('Could not read file'))

    reader.onload = () => {
      const source = reader.result as string
      const img = new Image()

      img.onerror = () => reject(new Error('That file is not a readable image'))

      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          // No canvas support -- fall back to the raw data URL.
          resolve(source)
          return
        }

        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }

      img.src = source
    }

    reader.readAsDataURL(file)
  })
}
