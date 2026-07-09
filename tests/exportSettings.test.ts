import {
  createDefaultExportSettings,
  getExportMimeType,
  getExportQuality,
  getExportedImageFileName,
  normalizeExportQuality,
} from '../src/lib/exportSettings'

describe('export settings', () => {
  it('defaults to lossless PNG export', () => {
    expect(createDefaultExportSettings()).toEqual({
      format: 'png',
      quality: 0.92,
    })
  })

  it('maps export formats to browser MIME types', () => {
    expect(getExportMimeType('png')).toBe('image/png')
    expect(getExportMimeType('jpeg')).toBe('image/jpeg')
    expect(getExportMimeType('webp')).toBe('image/webp')
  })

  it('uses quality only for lossy exports', () => {
    expect(getExportQuality({ format: 'png', quality: 0.4 })).toBeUndefined()
    expect(getExportQuality({ format: 'jpeg', quality: 0.4 })).toBe(0.4)
    expect(getExportQuality({ format: 'webp', quality: 1.4 })).toBe(1)
  })

  it('normalizes quality into a practical browser export range', () => {
    expect(normalizeExportQuality(-1)).toBe(0.1)
    expect(normalizeExportQuality(0.923)).toBe(0.92)
    expect(normalizeExportQuality(2)).toBe(1)
  })

  it('builds predictable exported image filenames', () => {
    expect(getExportedImageFileName('poster.final.tif', 'png')).toBe('poster.final-edited.png')
    expect(getExportedImageFileName('catalog', 'jpeg')).toBe('catalog-edited.jpg')
    expect(getExportedImageFileName('.hidden', 'webp')).toBe('image-edited.webp')
  })
})
