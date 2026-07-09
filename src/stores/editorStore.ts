import { defineStore } from 'pinia'

import {
  type AdjustmentKey,
  type CropRect,
  type FilterEffect,
  type ImageOperations,
  type ImageSize,
  clampAdjustment,
  clampCropToImage,
  cloneOperations,
  createDefaultOperations,
  exportOperationsJson,
  hasEdits,
  parseOperationsJson,
} from '../lib/imageOperations'

export interface OriginalImage {
  dataUrl: string
  fileName: string
  naturalSize: ImageSize
}

interface EditorState {
  originalImage: OriginalImage | null
  operations: ImageOperations
  undoStack: ImageOperations[]
  redoStack: ImageOperations[]
  isOriginalVisible: boolean
  errorMessage: string | null
}

const maxHistoryEntries = 40

export const useEditorStore = defineStore('editor', {
  state: (): EditorState => ({
    originalImage: null,
    operations: createDefaultOperations(),
    undoStack: [],
    redoStack: [],
    isOriginalVisible: false,
    errorMessage: null,
  }),
  getters: {
    hasImage: (state): boolean => state.originalImage !== null,
    hasEdits: (state): boolean => hasEdits(state.operations),
    canUndo: (state): boolean => state.undoStack.length > 0,
    canRedo: (state): boolean => state.redoStack.length > 0,
    activeOperations: (state): ImageOperations =>
      state.isOriginalVisible ? createDefaultOperations() : state.operations,
    operationsJson: (state): string => {
      if (!state.originalImage) {
        return exportOperationsJson(state.operations, {
          fileName: 'unloaded-image',
          naturalSize: { width: 0, height: 0 },
        })
      }

      return exportOperationsJson(state.operations, {
        fileName: state.originalImage.fileName,
        naturalSize: state.originalImage.naturalSize,
      })
    },
  },
  actions: {
    loadImage(image: OriginalImage) {
      this.originalImage = image
      this.operations = createDefaultOperations()
      this.undoStack = []
      this.redoStack = []
      this.isOriginalVisible = false
      this.errorMessage = null
    },
    clearImage() {
      this.originalImage = null
      this.operations = createDefaultOperations()
      this.undoStack = []
      this.redoStack = []
      this.isOriginalVisible = false
      this.errorMessage = null
    },
    setAdjustment(key: AdjustmentKey, value: number) {
      const nextOperations = cloneOperations(this.operations)
      nextOperations.adjustments[key] = clampAdjustment(value)
      this.replaceOperations(nextOperations)
    },
    setFilter(filter: FilterEffect) {
      const nextOperations = cloneOperations(this.operations)
      nextOperations.filter = filter
      this.replaceOperations(nextOperations)
    },
    setCrop(crop: CropRect | null) {
      const nextOperations = cloneOperations(this.operations)

      if (!crop || !this.originalImage) {
        nextOperations.crop = null
      } else {
        nextOperations.crop = clampCropToImage(crop, this.originalImage.naturalSize)
      }

      this.replaceOperations(nextOperations)
    },
    importOperationsJson(json: string) {
      if (!this.originalImage) {
        this.errorMessage = 'Load an image before importing operations.'
        return
      }

      try {
        this.replaceOperations(parseOperationsJson(json, this.originalImage.naturalSize))
        this.errorMessage = null
      } catch (error) {
        this.errorMessage =
          error instanceof Error ? error.message : 'Could not import operations JSON.'
      }
    },
    undo() {
      const previous = this.undoStack.pop()

      if (!previous) {
        return
      }

      this.redoStack.push(cloneOperations(this.operations))
      this.operations = previous
      this.isOriginalVisible = false
    },
    redo() {
      const next = this.redoStack.pop()

      if (!next) {
        return
      }

      this.undoStack.push(cloneOperations(this.operations))
      this.operations = next
      this.isOriginalVisible = false
    },
    resetEdits() {
      this.replaceOperations(createDefaultOperations())
    },
    setOriginalVisible(isVisible: boolean) {
      this.isOriginalVisible = isVisible
    },
    setError(message: string | null) {
      this.errorMessage = message
    },
    replaceOperations(nextOperations: ImageOperations) {
      if (operationsEqual(this.operations, nextOperations)) {
        this.isOriginalVisible = false
        return
      }

      this.undoStack.push(cloneOperations(this.operations))

      if (this.undoStack.length > maxHistoryEntries) {
        this.undoStack.shift()
      }

      this.redoStack = []
      this.operations = cloneOperations(nextOperations)
      this.isOriginalVisible = false
    },
  },
})

function operationsEqual(left: ImageOperations, right: ImageOperations): boolean {
  return JSON.stringify(left) === JSON.stringify(right)
}
