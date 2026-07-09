export type AdjustmentKey = 'brightness' | 'contrast' | 'saturation' | 'red' | 'green' | 'blue'
export type FilterEffect = 'none' | 'grayscale' | 'sepia'
export type PrintReadinessStatus = 'excellent' | 'good' | 'caution' | 'low'

export interface ImageSize {
  width: number
  height: number
}

export interface CropRect {
  x: number
  y: number
  width: number
  height: number
}

export interface ImageAdjustments {
  brightness: number
  contrast: number
  saturation: number
  red: number
  green: number
  blue: number
}

export interface ImageOperations {
  crop: CropRect | null
  adjustments: ImageAdjustments
  filter: FilterEffect
}

export interface OperationsSourceMetadata {
  fileName: string
  naturalSize: ImageSize
}

export interface PrintReadiness {
  dpi: number
  widthInches: number
  heightInches: number
  shortEdgePixels: number
  status: PrintReadinessStatus
  message: string
}

export interface OperationPipelineStep {
  id: string
  label: string
  detail: string
  active: boolean
}

export const neutralAdjustments: ImageAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  red: 100,
  green: 100,
  blue: 100,
}

const adjustmentKeys: AdjustmentKey[] = [
  'brightness',
  'contrast',
  'saturation',
  'red',
  'green',
  'blue',
]

export function createDefaultOperations(): ImageOperations {
  return {
    crop: null,
    adjustments: { ...neutralAdjustments },
    filter: 'none',
  }
}

export function cloneOperations(operations: ImageOperations): ImageOperations {
  return {
    crop: operations.crop ? { ...operations.crop } : null,
    adjustments: { ...operations.adjustments },
    filter: operations.filter,
  }
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function clampAdjustment(value: number): number {
  return Math.round(clampNumber(Number.isFinite(value) ? value : 100, 0, 200))
}

export function clampCropToImage(crop: CropRect, naturalSize: ImageSize): CropRect {
  const imageWidth = Math.max(1, Math.round(naturalSize.width))
  const imageHeight = Math.max(1, Math.round(naturalSize.height))
  const x = clampNumber(Math.round(crop.x), 0, imageWidth - 1)
  const y = clampNumber(Math.round(crop.y), 0, imageHeight - 1)
  const width = clampNumber(Math.round(crop.width), 1, imageWidth - x)
  const height = clampNumber(Math.round(crop.height), 1, imageHeight - y)

  return { x, y, width, height }
}

export function buildCssFilter(
  adjustments: ImageAdjustments,
  filter: FilterEffect = 'none',
): string {
  const filters = [
    `brightness(${adjustments.brightness}%)`,
    `contrast(${adjustments.contrast}%)`,
    `saturate(${adjustments.saturation}%)`,
  ]

  if (filter === 'grayscale') {
    filters.push('grayscale(100%)')
  }

  if (filter === 'sepia') {
    filters.push('sepia(100%)')
  }

  return filters.join(' ')
}

export function hasEdits(operations: ImageOperations): boolean {
  return (
    operations.crop !== null ||
    operations.filter !== 'none' ||
    adjustmentKeys.some((key) => operations.adjustments[key] !== neutralAdjustments[key])
  )
}

export function createCenteredCropForAspectRatio(
  naturalSize: ImageSize,
  aspectRatio: number,
): CropRect {
  const imageWidth = Math.max(1, Math.round(naturalSize.width))
  const imageHeight = Math.max(1, Math.round(naturalSize.height))

  if (!Number.isFinite(aspectRatio) || aspectRatio <= 0) {
    return { x: 0, y: 0, width: imageWidth, height: imageHeight }
  }

  const imageRatio = imageWidth / imageHeight

  if (imageRatio > aspectRatio) {
    const width = Math.round(imageHeight * aspectRatio)
    return {
      x: Math.round((imageWidth - width) / 2),
      y: 0,
      width,
      height: imageHeight,
    }
  }

  const height = Math.round(imageWidth / aspectRatio)
  return {
    x: 0,
    y: Math.round((imageHeight - height) / 2),
    width: imageWidth,
    height,
  }
}

export function deriveOutputSize(
  operations: ImageOperations,
  naturalSize: ImageSize,
): ImageSize {
  if (operations.crop) {
    return {
      width: Math.max(1, Math.round(operations.crop.width)),
      height: Math.max(1, Math.round(operations.crop.height)),
    }
  }

  return {
    width: Math.max(1, Math.round(naturalSize.width)),
    height: Math.max(1, Math.round(naturalSize.height)),
  }
}

export function getPrintReadiness(size: ImageSize, dpi = 300): PrintReadiness {
  const normalizedDpi = Math.max(1, Math.round(dpi))
  const width = Math.max(1, Math.round(size.width))
  const height = Math.max(1, Math.round(size.height))
  const shortEdgePixels = Math.min(width, height)

  if (shortEdgePixels >= 2400) {
    return {
      dpi: normalizedDpi,
      widthInches: roundToTwo(width / normalizedDpi),
      heightInches: roundToTwo(height / normalizedDpi),
      shortEdgePixels,
      status: 'excellent',
      message: 'Strong source size for high-quality print output.',
    }
  }

  if (shortEdgePixels >= 1800) {
    return {
      dpi: normalizedDpi,
      widthInches: roundToTwo(width / normalizedDpi),
      heightInches: roundToTwo(height / normalizedDpi),
      shortEdgePixels,
      status: 'good',
      message: 'Good for standard print output at this target DPI.',
    }
  }

  if (shortEdgePixels >= 900) {
    return {
      dpi: normalizedDpi,
      widthInches: roundToTwo(width / normalizedDpi),
      heightInches: roundToTwo(height / normalizedDpi),
      shortEdgePixels,
      status: 'caution',
      message: 'Usable for smaller print sizes; consider a larger source for premium output.',
    }
  }

  return {
    dpi: normalizedDpi,
    widthInches: roundToTwo(width / normalizedDpi),
    heightInches: roundToTwo(height / normalizedDpi),
    shortEdgePixels,
    status: 'low',
    message: 'Low source resolution for print; use a larger original or reduce output size.',
  }
}

export function exportOperationsJson(
  operations: ImageOperations,
  source: OperationsSourceMetadata,
): string {
  const replayOperations: object[] = []

  if (operations.crop) {
    replayOperations.push({
      type: 'crop',
      unit: 'px',
      rect: operations.crop,
    })
  }

  for (const key of adjustmentKeys) {
    const value = operations.adjustments[key]

    if (value !== neutralAdjustments[key]) {
      replayOperations.push({ type: key, value, unit: 'percent' })
    }
  }

  if (operations.filter !== 'none') {
    replayOperations.push({ type: 'filter', value: operations.filter })
  }

  return JSON.stringify(
    {
      version: 1,
      source,
      operations: replayOperations,
    },
    null,
    2,
  )
}

export function describeOperationPipeline(
  operations: ImageOperations,
): OperationPipelineStep[] {
  const steps: OperationPipelineStep[] = [
    {
      id: 'source',
      label: 'Original source',
      detail: 'Preserved as the immutable input.',
      active: true,
    },
  ]

  if (operations.crop) {
    steps.push({
      id: 'crop',
      label: 'Crop',
      detail: `x ${operations.crop.x}, y ${operations.crop.y}, ${operations.crop.width} x ${operations.crop.height} px`,
      active: true,
    })
  }

  for (const key of adjustmentKeys) {
    const value = operations.adjustments[key]

    if (value !== neutralAdjustments[key]) {
      steps.push({
        id: key,
        label: titleCaseAdjustment(key),
        detail: `${value}%`,
        active: true,
      })
    }
  }

  if (operations.filter !== 'none') {
    steps.push({
      id: 'filter',
      label: 'Filter',
      detail: titleCaseFilter(operations.filter),
      active: true,
    })
  }

  steps.push({
    id: 'export',
    label: 'Export',
    detail: 'Rendered from source and operations.',
    active: true,
  })

  return steps
}

export function parseOperationsJson(json: string, naturalSize: ImageSize): ImageOperations {
  let payload: unknown

  try {
    payload = JSON.parse(json)
  } catch {
    throw new Error('Operations JSON is not valid JSON.')
  }

  if (!isRecord(payload) || payload.version !== 1 || !Array.isArray(payload.operations)) {
    throw new Error('Operations JSON must use version 1 and include an operations array.')
  }

  const operations = createDefaultOperations()

  for (const operation of payload.operations) {
    if (!isRecord(operation) || typeof operation.type !== 'string') {
      continue
    }

    if (operation.type === 'crop' && isRecord(operation.rect)) {
      operations.crop = clampCropToImage(
        {
          x: readNumber(operation.rect.x, 0),
          y: readNumber(operation.rect.y, 0),
          width: readNumber(operation.rect.width, naturalSize.width),
          height: readNumber(operation.rect.height, naturalSize.height),
        },
        naturalSize,
      )
      continue
    }

    applyReplayOperation(operation, operations)
  }

  return operations
}

function applyReplayOperation(
  operation: Record<string, unknown>,
  operations: ImageOperations,
): void {
  if (typeof operation.type !== 'string') {
    return
  }

  if (isAdjustmentKey(operation.type)) {
    operations.adjustments[operation.type] = clampAdjustment(readNumber(operation.value, 100))
    return
  }

  if (operation.type === 'filter' && isFilterEffect(operation.value)) {
    operations.filter = operation.value
  }
}

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100
}

function readNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isAdjustmentKey(value: string): value is AdjustmentKey {
  return adjustmentKeys.includes(value as AdjustmentKey)
}

function isFilterEffect(value: unknown): value is FilterEffect {
  return value === 'none' || value === 'grayscale' || value === 'sepia'
}

function titleCaseAdjustment(adjustment: AdjustmentKey): string {
  return adjustment.charAt(0).toUpperCase() + adjustment.slice(1)
}

function titleCaseFilter(filter: FilterEffect): string {
  if (filter === 'grayscale') {
    return 'Greyscale'
  }

  if (filter === 'sepia') {
    return 'Sepia'
  }

  return 'None'
}
