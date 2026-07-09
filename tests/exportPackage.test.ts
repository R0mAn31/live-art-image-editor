import JSZip from 'jszip'

import {
  createExportPackageBlob,
  getExportPackageFileName,
} from '../src/lib/exportPackage'

describe('export package', () => {
  it('builds predictable package filenames', () => {
    expect(getExportPackageFileName('poster.final.tif')).toBe('poster.final-edit-package.zip')
    expect(getExportPackageFileName('catalog')).toBe('catalog-edit-package.zip')
    expect(getExportPackageFileName('.hidden')).toBe('image-edit-package.zip')
  })

  it('packages the rendered image, operations JSON, and manifest together', async () => {
    const packageBlob = await createExportPackageBlob({
      imageBlob: new Blob(['image-bytes'], { type: 'image/jpeg' }),
      imageFileName: 'poster-edited.jpg',
      operationsJson: '{"version":1,"operations":[]}',
      operationsFileName: 'poster-operations.json',
      sourceFileName: 'poster.tif',
    })

    const zip = await JSZip.loadAsync(await blobToArrayBuffer(packageBlob))

    await expect(zip.file('image/poster-edited.jpg')?.async('string')).resolves.toBe('image-bytes')
    await expect(zip.file('operations/poster-operations.json')?.async('string')).resolves.toBe(
      '{"version":1,"operations":[]}',
    )
    await expect(zip.file('manifest.json')?.async('string')).resolves.toBe(
      JSON.stringify(
        {
          version: 1,
          sourceFileName: 'poster.tif',
          imageFileName: 'image/poster-edited.jpg',
          operationsFileName: 'operations/poster-operations.json',
        },
        null,
        2,
      ),
    )
  })
})

function blobToArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as ArrayBuffer)
    reader.onerror = () => reject(new Error('Could not read package blob.'))
    reader.readAsArrayBuffer(blob)
  })
}
