import { computed, nextTick, onBeforeUnmount, ref } from 'vue'

import {
  constrainDisplayCrop,
  displayCropToNaturalCrop,
  getDefaultNaturalCrop,
  naturalCropToDisplayCrop,
} from '../lib/cropGeometry'
import { createCenteredCropForAspectRatio, type CropRect, type ImageSize } from '../lib/imageOperations'

type DragMode = 'move' | 'n' | 'e' | 's' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

interface CropSource {
  naturalSize: ImageSize
}

interface UseCropBoxOptions {
  getCrop: () => CropRect | null
  getSource: () => CropSource | null
  setCrop: (crop: CropRect | null) => void
  showPreview: () => void
}

const minimumCropSize = 48

export function useCropBox(options: UseCropBoxOptions) {
  const cropStage = ref<HTMLDivElement | null>(null)
  const cropImage = ref<HTMLImageElement | null>(null)
  const cropBox = ref<CropRect>({ x: 48, y: 48, width: 260, height: 180 })
  const resizeHandles: DragMode[] = ['nw', 'ne', 'sw', 'se']

  const cropBoxStyle = computed(() => ({
    left: `${cropBox.value.x}px`,
    top: `${cropBox.value.y}px`,
    width: `${cropBox.value.width}px`,
    height: `${cropBox.value.height}px`,
  }))

  let dragState:
    | {
        mode: DragMode
        pointerX: number
        pointerY: number
        initial: CropRect
      }
    | null = null

  function syncCropBoxFromOperations(): void {
    const source = options.getSource()
    const displaySize = getCropImageDisplaySize()

    if (!source || !displaySize) {
      return
    }

    cropBox.value = naturalCropToDisplayCrop(
      options.getCrop() ?? getDefaultNaturalCrop(source.naturalSize),
      source.naturalSize,
      displaySize,
    )
  }

  function startDrag(event: PointerEvent, mode: DragMode): void {
    if (!cropStage.value) {
      return
    }

    dragState = {
      mode,
      pointerX: event.clientX,
      pointerY: event.clientY,
      initial: { ...cropBox.value },
    }

    window.addEventListener('pointermove', handleDrag)
    window.addEventListener('pointerup', stopDrag, { once: true })
  }

  function applyCrop(): void {
    const source = options.getSource()
    const displaySize = getCropImageDisplaySize()

    if (!source || !displaySize) {
      return
    }

    options.setCrop(displayCropToNaturalCrop(cropBox.value, source.naturalSize, displaySize))
    options.showPreview()
  }

  function clearCrop(): void {
    options.setCrop(null)
    syncCropBoxFromOperations()
  }

  function applyCropPreset(aspectRatio: number | null): void {
    const source = options.getSource()

    if (!source) {
      return
    }

    if (!aspectRatio) {
      options.setCrop(null)
      syncCropBoxFromOperations()
      return
    }

    options.setCrop(createCenteredCropForAspectRatio(source.naturalSize, aspectRatio))

    void nextTick(() => syncCropBoxFromOperations())
  }

  function handleDrag(event: PointerEvent): void {
    if (!dragState || !cropStage.value) {
      return
    }

    const deltaX = event.clientX - dragState.pointerX
    const deltaY = event.clientY - dragState.pointerY
    const stage = cropStage.value.getBoundingClientRect()
    const next = { ...dragState.initial }

    if (dragState.mode === 'move') {
      next.x = dragState.initial.x + deltaX
      next.y = dragState.initial.y + deltaY
    } else {
      if (dragState.mode.includes('e')) {
        next.width = dragState.initial.width + deltaX
      }
      if (dragState.mode.includes('s')) {
        next.height = dragState.initial.height + deltaY
      }
      if (dragState.mode.includes('w')) {
        next.x = dragState.initial.x + deltaX
        next.width = dragState.initial.width - deltaX
      }
      if (dragState.mode.includes('n')) {
        next.y = dragState.initial.y + deltaY
        next.height = dragState.initial.height - deltaY
      }
    }

    cropBox.value = constrainDisplayCrop(next, stage, minimumCropSize)
  }

  function stopDrag(): void {
    window.removeEventListener('pointermove', handleDrag)
    dragState = null
  }

  function getCropImageDisplaySize(): ImageSize | null {
    if (!cropImage.value) {
      return null
    }

    const width = cropImage.value.clientWidth
    const height = cropImage.value.clientHeight

    if (width <= 0 || height <= 0) {
      return null
    }

    return { width, height }
  }

  onBeforeUnmount(() => {
    window.removeEventListener('pointermove', handleDrag)
  })

  return {
    cropBoxStyle,
    cropImage,
    cropStage,
    resizeHandles,
    applyCrop,
    applyCropPreset,
    clearCrop,
    startDrag,
    syncCropBoxFromOperations,
  }
}
