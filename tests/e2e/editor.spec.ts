import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const imageFixture = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="3"><rect width="4" height="3" fill="#f06449"/><rect width="2" height="3" fill="#176b87"/></svg>',
)

test('loads, edits, exports, imports, and keeps the original image replayable', async ({
  page,
}) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Clean print-prep editing without touching the original.' }),
  ).toHaveCount(0)

  await page.getByTestId('image-file-input').setInputFiles({
    name: 'print-sample.svg',
    mimeType: 'image/svg+xml',
    buffer: imageFixture,
  })

  await expect(page.getByTestId('loaded-file-name')).toContainText('print-sample.svg')
  await expect(page.getByTestId('output-size')).toContainText('4 x 3 px')
  await expect(page.getByTestId('workspace-shell')).toBeVisible()
  await expect(page.getByTestId('editor-tab-edit')).toHaveAttribute('aria-selected', 'true')

  await page.getByTestId('crop-preset-1-1').click()
  await expect(page.getByTestId('crop-x-input').locator('input')).toHaveValue('1')
  await expect(page.getByTestId('crop-width-input').locator('input')).toHaveValue('3')
  await page.getByTestId('crop-width-input').locator('input').fill('2')
  await page.getByTestId('crop-height-input').locator('input').fill('2')
  await expect(page.getByTestId('output-size')).toContainText('2 x 2 px')
  await page.getByTestId('brightness-input').locator('input').fill('125')
  await page.getByTestId('red-input').locator('input').fill('135')
  await page.getByTestId('green-input').locator('input').fill('92')
  await page.getByTestId('blue-input').locator('input').fill('118')
  await expect(page.getByTestId('layer-count')).toHaveCount(0)
  await expect(page.getByTestId('layer-add-button')).toHaveCount(0)
  await page.getByTestId('filter-select').click()
  await page.getByRole('option', { name: 'Sepia' }).click()

  await page.getByTestId('editor-tab-info').click()
  await expect(page.getByTestId('edit-history')).toContainText('Crop')
  await expect(page.getByTestId('edit-history')).toContainText('Brightness')
  await expect(page.getByTestId('edit-history')).toContainText('Red')
  await expect(page.getByTestId('edit-history')).toContainText('135%')
  await expect(page.getByTestId('edit-history')).toContainText('Sepia filter')
  await expect(page.getByTestId('operations-json')).toContainText('"type": "crop"')
  await expect(page.getByTestId('operations-json')).not.toContainText('"type": "layer"')
  await expect(page.getByTestId('operations-json')).toContainText('"type": "red"')
  await expect(page.getByTestId('operations-json')).toContainText('"value": "sepia"')
  await expect(page.getByTestId('operation-pipeline')).toContainText('Original source')
  await expect(page.getByTestId('pipeline-step-crop')).toContainText('Crop')
  await expect(page.getByTestId('pipeline-step-red')).toContainText('135%')
  await expect(page.getByTestId('pipeline-step-filter')).toContainText('Sepia')
  await expect(page.getByTestId('pipeline-step-export')).toContainText(
    'Rendered from source and operations.',
  )

  await page.getByTestId('undo-button').click()
  await expect(page.getByTestId('operations-json')).not.toContainText('"value": "sepia"')

  await page.getByTestId('redo-button').click()
  await expect(page.getByTestId('operations-json')).toContainText('"value": "sepia"')

  await page.getByTestId('editor-tab-export').click()
  const jsonDownloadPromise = page.waitForEvent('download')
  await page.getByTestId('export-json-button').click()
  const jsonDownload = await jsonDownloadPromise
  expect(jsonDownload.suggestedFilename()).toBe('print-sample-operations.json')

  const jsonPath = await jsonDownload.path()
  expect(jsonPath).toBeTruthy()
  const exportedJson = await readFile(jsonPath!, 'utf8')
  expect(JSON.parse(exportedJson).operations).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ type: 'crop' }),
      expect.objectContaining({ type: 'brightness', value: 125 }),
      expect.objectContaining({ type: 'red', value: 135 }),
      expect.objectContaining({ type: 'filter', value: 'sepia' }),
    ]),
  )

  await page.getByTestId('reset-edits-button').click()
  await page.getByTestId('editor-tab-info').click()
  await expect(page.getByTestId('operations-json')).not.toContainText('"value": "sepia"')

  await page.getByTestId('json-file-input').setInputFiles({
    name: 'print-sample-operations.json',
    mimeType: 'application/json',
    buffer: Buffer.from(exportedJson),
  })
  await expect(page.getByTestId('operations-json')).toContainText('"value": "sepia"')

  await page.getByTestId('editor-tab-export').click()
  await page.getByTestId('export-format-select').click()
  await page.getByRole('option', { name: 'JPEG' }).click()

  const imageDownloadPromise = page.waitForEvent('download')
  await page.getByTestId('export-image-button').click()
  const imageDownload = await imageDownloadPromise
  expect(imageDownload.suggestedFilename()).toBe('print-sample-edited.jpg')

  const packageDownloadPromise = page.waitForEvent('download')
  await page.getByTestId('export-package-button').click()
  const packageDownload = await packageDownloadPromise
  expect(packageDownload.suggestedFilename()).toBe('print-sample-edit-package.zip')
})
