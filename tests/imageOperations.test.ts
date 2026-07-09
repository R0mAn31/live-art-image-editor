import {
  buildCssFilter,
  clampCropToImage,
  createCenteredCropForAspectRatio,
  createDefaultOperations,
  deriveOutputSize,
  describeOperationPipeline,
  exportOperationsJson,
  getPrintReadiness,
  hasEdits,
  parseOperationsJson,
} from '../src/lib/imageOperations'

describe('image operation model', () => {
  it('starts with a neutral, non-destructive operation set without layers', () => {
    expect(createDefaultOperations()).toEqual({
      crop: null,
      adjustments: {
        brightness: 100,
        contrast: 100,
        saturation: 100,
        red: 100,
        green: 100,
        blue: 100,
      },
      filter: 'none',
    })
  })

  it('builds a CSS/canvas filter string from adjustments and filter effect', () => {
    const filter = buildCssFilter({
      brightness: 132,
      contrast: 86,
      saturation: 141,
      red: 100,
      green: 100,
      blue: 100,
    }, 'sepia')

    expect(filter).toBe('brightness(132%) contrast(86%) saturate(141%) sepia(100%)')
  })

  it('clamps crop rectangles to natural image bounds', () => {
    const crop = clampCropToImage(
      { x: -40, y: 20, width: 900, height: 500 },
      { width: 640, height: 360 },
    )

    expect(crop).toEqual({ x: 0, y: 20, width: 640, height: 340 })
  })

  it('detects whether operations differ from the original image', () => {
    expect(hasEdits(createDefaultOperations())).toBe(false)
    expect(
      hasEdits({
        ...createDefaultOperations(),
        adjustments: {
          brightness: 100,
          contrast: 100,
          saturation: 65,
          red: 100,
          green: 100,
          blue: 100,
        },
      }),
    ).toBe(true)
  })

  it('exports replayable operations JSON with source metadata and RGB adjustments', () => {
    const json = exportOperationsJson(
      {
        crop: { x: 12, y: 20, width: 320, height: 240 },
        adjustments: {
          brightness: 115,
          contrast: 94,
          saturation: 122,
          red: 108,
          green: 91,
          blue: 105,
        },
        filter: 'grayscale',
      },
      {
        fileName: 'poster.jpg',
        naturalSize: { width: 1200, height: 800 },
      },
    )

    expect(JSON.parse(json)).toEqual({
      version: 1,
      source: {
        fileName: 'poster.jpg',
        naturalSize: { width: 1200, height: 800 },
      },
      operations: [
        {
          type: 'crop',
          unit: 'px',
          rect: { x: 12, y: 20, width: 320, height: 240 },
        },
        { type: 'brightness', value: 115, unit: 'percent' },
        { type: 'contrast', value: 94, unit: 'percent' },
        { type: 'saturation', value: 122, unit: 'percent' },
        { type: 'red', value: 108, unit: 'percent' },
        { type: 'green', value: 91, unit: 'percent' },
        { type: 'blue', value: 105, unit: 'percent' },
        { type: 'filter', value: 'grayscale' },
      ],
    })
  })

  it('imports replayable operations JSON and clamps it to the current original image', () => {
    const json = JSON.stringify({
      version: 1,
      source: {
        fileName: 'external.jpg',
        naturalSize: { width: 4000, height: 3000 },
      },
      operations: [
        {
          type: 'crop',
          unit: 'px',
          rect: { x: 100, y: 120, width: 5000, height: 900 },
        },
        { type: 'brightness', value: 240, unit: 'percent' },
        { type: 'contrast', value: 74, unit: 'percent' },
        { type: 'saturation', value: -20, unit: 'percent' },
        { type: 'red', value: 220, unit: 'percent' },
        { type: 'green', value: -20, unit: 'percent' },
        { type: 'blue', value: 145, unit: 'percent' },
        { type: 'filter', value: 'sepia' },
      ],
    })

    expect(parseOperationsJson(json, { width: 1600, height: 1200 })).toEqual({
      crop: { x: 100, y: 120, width: 1500, height: 900 },
      adjustments: {
        brightness: 200,
        contrast: 74,
        saturation: 0,
        red: 200,
        green: 0,
        blue: 145,
      },
      filter: 'sepia',
    })
  })

  it('creates centered crop rectangles for aspect-ratio presets', () => {
    expect(createCenteredCropForAspectRatio({ width: 1000, height: 800 }, 1)).toEqual({
      x: 100,
      y: 0,
      width: 800,
      height: 800,
    })
    expect(createCenteredCropForAspectRatio({ width: 1000, height: 800 }, 16 / 9)).toEqual({
      x: 0,
      y: 119,
      width: 1000,
      height: 563,
    })
  })

  it('derives output dimensions and print-readiness from the active crop', () => {
    const outputSize = deriveOutputSize(
      {
        ...createDefaultOperations(),
        crop: { x: 10, y: 20, width: 1800, height: 1200 },
      },
      { width: 3200, height: 2400 },
    )

    expect(outputSize).toEqual({ width: 1800, height: 1200 })
    expect(getPrintReadiness(outputSize, 300)).toEqual({
      dpi: 300,
      widthInches: 6,
      heightInches: 4,
      shortEdgePixels: 1200,
      status: 'caution',
      message: 'Usable for smaller print sizes; consider a larger source for premium output.',
    })
  })

  it('describes the active operation pipeline for reviewer-facing UI', () => {
    expect(
      describeOperationPipeline({
        crop: { x: 10, y: 20, width: 800, height: 600 },
        adjustments: {
          brightness: 125,
          contrast: 100,
          saturation: 80,
          red: 110,
          green: 100,
          blue: 100,
        },
        filter: 'sepia',
      }),
    ).toEqual([
      {
        id: 'source',
        label: 'Original source',
        detail: 'Preserved as the immutable input.',
        active: true,
      },
      {
        id: 'crop',
        label: 'Crop',
        detail: 'x 10, y 20, 800 x 600 px',
        active: true,
      },
      {
        id: 'brightness',
        label: 'Brightness',
        detail: '125%',
        active: true,
      },
      {
        id: 'saturation',
        label: 'Saturation',
        detail: '80%',
        active: true,
      },
      {
        id: 'red',
        label: 'Red',
        detail: '110%',
        active: true,
      },
      {
        id: 'filter',
        label: 'Filter',
        detail: 'Sepia',
        active: true,
      },
      {
        id: 'export',
        label: 'Export',
        detail: 'Rendered from source and operations.',
        active: true,
      },
    ])
  })
})
