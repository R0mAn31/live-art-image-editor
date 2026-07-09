import { createPinia, setActivePinia } from 'pinia'

import { useEditorStore } from '../src/stores/editorStore'

describe('editor store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('keeps original image data separate from derived operations', () => {
    const store = useEditorStore()

    store.loadImage({
      dataUrl: 'data:image/png;base64,original',
      fileName: 'original.png',
      naturalSize: { width: 800, height: 600 },
    })
    store.setAdjustment('brightness', 125)
    store.setCrop({ x: 50, y: 60, width: 300, height: 200 })

    expect(store.originalImage?.dataUrl).toBe('data:image/png;base64,original')
    expect(store.operations.crop).toEqual({ x: 50, y: 60, width: 300, height: 200 })
    expect(store.operations.adjustments.brightness).toBe(125)
  })

  it('resets edits without discarding the uploaded original', () => {
    const store = useEditorStore()

    store.loadImage({
      dataUrl: 'data:image/png;base64,original',
      fileName: 'original.png',
      naturalSize: { width: 800, height: 600 },
    })
    store.setAdjustment('contrast', 75)
    store.setFilter('sepia')
    store.resetEdits()

    expect(store.originalImage?.fileName).toBe('original.png')
    expect(store.operations).toEqual({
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

  it('serializes current operations as replayable JSON', () => {
    const store = useEditorStore()

    store.loadImage({
      dataUrl: 'data:image/jpeg;base64,original',
      fileName: 'catalog.jpg',
      naturalSize: { width: 1600, height: 1200 },
    })
    store.setAdjustment('saturation', 140)
    store.setAdjustment('red', 132)

    expect(JSON.parse(store.operationsJson)).toMatchObject({
      version: 1,
      source: {
        fileName: 'catalog.jpg',
        naturalSize: { width: 1600, height: 1200 },
      },
      operations: [
        { type: 'saturation', value: 140, unit: 'percent' },
        { type: 'red', value: 132, unit: 'percent' },
      ],
    })
  })

  it('supports undo and redo for operation changes', () => {
    const store = useEditorStore()

    store.loadImage({
      dataUrl: 'data:image/jpeg;base64,original',
      fileName: 'catalog.jpg',
      naturalSize: { width: 1600, height: 1200 },
    })
    store.setAdjustment('brightness', 120)
    store.setFilter('sepia')

    expect(store.canUndo).toBe(true)
    expect(store.canRedo).toBe(false)

    store.undo()
    expect(store.operations.filter).toBe('none')
    expect(store.operations.adjustments.brightness).toBe(120)
    expect(store.canRedo).toBe(true)

    store.redo()
    expect(store.operations.filter).toBe('sepia')
    expect(store.operations.adjustments.brightness).toBe(120)
  })

  it('imports JSON operations without replacing the original image', () => {
    const store = useEditorStore()

    store.loadImage({
      dataUrl: 'data:image/jpeg;base64,original',
      fileName: 'catalog.jpg',
      naturalSize: { width: 1600, height: 1200 },
    })

    store.importOperationsJson(
      JSON.stringify({
        version: 1,
        source: {
          fileName: 'other-file.jpg',
          naturalSize: { width: 4000, height: 3000 },
        },
        operations: [
          { type: 'crop', unit: 'px', rect: { x: 0, y: 0, width: 900, height: 600 } },
          { type: 'filter', value: 'grayscale' },
          { type: 'blue', value: 72, unit: 'percent' },
        ],
      }),
    )

    expect(store.originalImage?.fileName).toBe('catalog.jpg')
    expect(store.operations).toMatchObject({
      crop: { x: 0, y: 0, width: 900, height: 600 },
      filter: 'grayscale',
      adjustments: expect.objectContaining({ blue: 72 }),
    })
  })
})
