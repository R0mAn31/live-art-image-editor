export type ExportFormat = 'png' | 'jpeg' | 'webp'

export interface ExportSettings {
  format: ExportFormat
  quality: number
}

const formatExtensions: Record<ExportFormat, string> = {
  png: 'png',
  jpeg: 'jpg',
  webp: 'webp',
}

const formatMimeTypes: Record<ExportFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
}

export function createDefaultExportSettings(): ExportSettings {
  return {
    format: 'png',
    quality: 0.92,
  }
}

export function getExportMimeType(format: ExportFormat): string {
  return formatMimeTypes[format]
}

export function normalizeExportQuality(value: number): number {
  const normalized = Number.isFinite(value) ? value : 0.92
  return Math.round(Math.min(Math.max(normalized, 0.1), 1) * 100) / 100
}

export function getExportQuality(settings: ExportSettings): number | undefined {
  if (settings.format === 'png') {
    return undefined
  }

  return normalizeExportQuality(settings.quality)
}

export function getExportedImageFileName(fileName: string, format: ExportFormat): string {
  const baseName = fileName.replace(/\.[^.]+$/, '')
  const safeBaseName = baseName && !baseName.startsWith('.') ? baseName : 'image'

  return `${safeBaseName}-edited.${formatExtensions[format]}`
}
