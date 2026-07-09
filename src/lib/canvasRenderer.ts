import type { ImageAdjustments, ImageOperations } from './imageOperations'

export async function loadImageElement(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not load image data.'))
    image.src = source
  })
}

export async function renderImageToCanvas(
  source: string,
  operations: ImageOperations,
): Promise<HTMLCanvasElement> {
  const image = await loadImageElement(source)
  const crop = operations.crop ?? {
    x: 0,
    y: 0,
    width: image.naturalWidth,
    height: image.naturalHeight,
  }

  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(crop.width))
  canvas.height = Math.max(1, Math.round(crop.height))

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Canvas is not supported in this browser.')
  }

  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    canvas.width,
    canvas.height,
  )

  applyAdjustments(context, canvas.width, canvas.height, operations)

  return canvas
}

export async function canvasToBlob(
  canvas: HTMLCanvasElement,
  type = 'image/png',
  quality = 0.95,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not export image.'))
          return
        }

        resolve(blob)
      },
      type,
      quality,
    )
  })
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function applyAdjustments(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  operations: ImageOperations,
): void {
  const imageData = context.getImageData(0, 0, width, height)
  applyPixelTransform(imageData.data, operations.adjustments, operations.filter)
  context.putImageData(imageData, 0, 0)
}

function applyPixelTransform(
  pixels: Uint8ClampedArray,
  adjustments: ImageAdjustments,
  filter: ImageOperations['filter'],
): void {
  const brightness = adjustments.brightness / 100
  const contrast = adjustments.contrast / 100
  const saturation = adjustments.saturation / 100
  const red = adjustments.red / 100
  const green = adjustments.green / 100
  const blue = adjustments.blue / 100

  for (let index = 0; index < pixels.length; index += 4) {
    let nextRed = pixels[index] * brightness
    let nextGreen = pixels[index + 1] * brightness
    let nextBlue = pixels[index + 2] * brightness

    nextRed = (nextRed - 128) * contrast + 128
    nextGreen = (nextGreen - 128) * contrast + 128
    nextBlue = (nextBlue - 128) * contrast + 128

    const luminance = 0.2126 * nextRed + 0.7152 * nextGreen + 0.0722 * nextBlue
    nextRed = luminance + (nextRed - luminance) * saturation
    nextGreen = luminance + (nextGreen - luminance) * saturation
    nextBlue = luminance + (nextBlue - luminance) * saturation

    if (filter === 'grayscale') {
      nextRed = luminance
      nextGreen = luminance
      nextBlue = luminance
    }

    if (filter === 'sepia') {
      const sepiaRed = nextRed * 0.393 + nextGreen * 0.769 + nextBlue * 0.189
      const sepiaGreen = nextRed * 0.349 + nextGreen * 0.686 + nextBlue * 0.168
      const sepiaBlue = nextRed * 0.272 + nextGreen * 0.534 + nextBlue * 0.131
      nextRed = sepiaRed
      nextGreen = sepiaGreen
      nextBlue = sepiaBlue
    }

    pixels[index] = clampByte(nextRed * red)
    pixels[index + 1] = clampByte(nextGreen * green)
    pixels[index + 2] = clampByte(nextBlue * blue)
  }
}

function clampByte(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)))
}
