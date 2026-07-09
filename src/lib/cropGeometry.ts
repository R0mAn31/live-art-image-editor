import type { CropRect, ImageSize } from './imageOperations'

export function getDefaultNaturalCrop(naturalSize: ImageSize): CropRect {
  return {
    x: naturalSize.width * 0.15,
    y: naturalSize.height * 0.15,
    width: naturalSize.width * 0.7,
    height: naturalSize.height * 0.7,
  }
}

export function naturalCropToDisplayCrop(
  crop: CropRect,
  naturalSize: ImageSize,
  displaySize: ImageSize,
): CropRect {
  return {
    x: (crop.x / naturalSize.width) * displaySize.width,
    y: (crop.y / naturalSize.height) * displaySize.height,
    width: (crop.width / naturalSize.width) * displaySize.width,
    height: (crop.height / naturalSize.height) * displaySize.height,
  }
}

export function displayCropToNaturalCrop(
  crop: CropRect,
  naturalSize: ImageSize,
  displaySize: ImageSize,
): CropRect {
  return {
    x: Math.round((crop.x / displaySize.width) * naturalSize.width),
    y: Math.round((crop.y / displaySize.height) * naturalSize.height),
    width: Math.round((crop.width / displaySize.width) * naturalSize.width),
    height: Math.round((crop.height / displaySize.height) * naturalSize.height),
  }
}

export function constrainDisplayCrop(
  crop: CropRect,
  stageSize: ImageSize,
  minimumCropSize: number,
): CropRect {
  const width = Math.min(Math.max(crop.width, minimumCropSize), stageSize.width)
  const height = Math.min(Math.max(crop.height, minimumCropSize), stageSize.height)
  const x = Math.min(Math.max(crop.x, 0), Math.max(0, stageSize.width - width))
  const y = Math.min(Math.max(crop.y, 0), Math.max(0, stageSize.height - height))

  return { x, y, width, height }
}
