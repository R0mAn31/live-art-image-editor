import JSZip from 'jszip'

export interface ExportPackageInput {
  imageBlob: Blob
  imageFileName: string
  operationsJson: string
  operationsFileName: string
  sourceFileName: string
}

export function getExportPackageFileName(fileName: string): string {
  const baseName = fileName.replace(/\.[^.]+$/, '')
  const safeBaseName = baseName && !baseName.startsWith('.') ? baseName : 'image'

  return `${safeBaseName}-edit-package.zip`
}

export async function createExportPackageBlob(input: ExportPackageInput): Promise<Blob> {
  const zip = new JSZip()
  const imagePath = `image/${input.imageFileName}`
  const operationsPath = `operations/${input.operationsFileName}`

  zip.file(imagePath, input.imageBlob)
  zip.file(operationsPath, input.operationsJson)
  zip.file(
    'manifest.json',
    JSON.stringify(
      {
        version: 1,
        sourceFileName: input.sourceFileName,
        imageFileName: imagePath,
        operationsFileName: operationsPath,
      },
      null,
      2,
    ),
  )

  return zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: {
      level: 6,
    },
  })
}
