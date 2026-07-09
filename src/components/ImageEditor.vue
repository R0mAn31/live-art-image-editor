<template>
  <div class="editor-page">
    <input
      ref="fileInput"
      class="native-file"
      type="file"
      accept="image/*"
      data-testid="image-file-input"
      @change="handleNativeFileInput"
    />
    <input
      ref="jsonInput"
      class="native-file"
      type="file"
      accept="application/json,.json"
      data-testid="json-file-input"
      @change="handleOperationsImportInput"
    />

    <header class="topbar">
      <div>
        <p class="eyebrow">LiveArt Image Editor</p>
      </div>
    </header>

    <v-alert
      v-if="editor.errorMessage"
      class="mb-4"
      type="error"
      variant="tonal"
      density="comfortable"
    >
      {{ editor.errorMessage }}
    </v-alert>

    <EditorEmptyState
      v-if="!editor.originalImage"
      :is-dragging="isDraggingFile"
      @choose-image="fileInput?.click()"
      @dragging="isDraggingFile = $event"
      @drop-file="loadImageFile"
    />

    <section v-else class="workspace" data-testid="workspace-shell">
      <main class="workbench-main">
        <EditorCommandBar
          :can-redo="editor.canRedo"
          :can-undo="editor.canUndo"
          :file-name="editor.originalImage.fileName"
          :has-edits="editor.hasEdits"
          :output-size="outputSize"
          :source-size="editor.originalImage.naturalSize"
          @clear-image="editor.clearImage()"
          @export-image="exportImage"
          @export-json="exportJson"
          @export-package="exportPackage"
          @import-json="jsonInput?.click()"
          @redo="editor.redo()"
          @replace-image="fileInput?.click()"
          @reset-edits="editor.resetEdits()"
          @undo="editor.undo()"
        />

        <section class="preview-panel">
          <div class="preview-toolbar">
            <v-btn-toggle v-model="viewMode" mandatory divided density="comfortable">
              <v-btn value="preview" prepend-icon="mdi-monitor-screenshot">Preview</v-btn>
              <v-btn value="crop" prepend-icon="mdi-crop">Crop</v-btn>
            </v-btn-toggle>
            <v-switch
              :model-value="editor.isOriginalVisible"
              color="primary"
              hide-details
              inset
              label="Original"
              @update:model-value="editor.setOriginalVisible(Boolean($event))"
            />
          </div>

          <div v-show="viewMode === 'preview'" class="canvas-wrap">
            <canvas ref="previewCanvas" class="preview-canvas" />
          </div>

          <div v-show="viewMode === 'crop'" class="crop-wrap">
            <div ref="cropStage" class="crop-stage">
              <img
                ref="cropImage"
                class="crop-image"
                :src="editor.originalImage.dataUrl"
                alt="Uploaded original"
                @load="syncCropBoxFromOperations"
              />
              <div
                class="crop-box"
                :style="cropBoxStyle"
                @pointerdown="startDrag($event, 'move')"
              >
                <span
                  v-for="handle in resizeHandles"
                  :key="handle"
                  class="crop-handle"
                  :class="`crop-handle--${handle}`"
                  @pointerdown.stop="startDrag($event, handle)"
                />
              </div>
            </div>
            <div class="crop-actions">
              <v-btn color="primary" prepend-icon="mdi-check" @click="applyCrop">Apply crop</v-btn>
              <v-btn variant="text" prepend-icon="mdi-crop-free" @click="clearCrop">Clear crop</v-btn>
            </div>
          </div>
        </section>
      </main>

      <aside class="inspector-panel" aria-label="Editor inspector">
        <div class="inspector-title">
          <strong>Inspector</strong>
          <span>{{ editor.hasEdits ? 'Non-destructive edits active' : 'Original source loaded' }}</span>
        </div>

        <v-tabs v-model="inspectorTab" class="inspector-tabs" density="comfortable" grow>
          <v-tab data-testid="editor-tab-edit" value="edit" prepend-icon="mdi-tune">Edit</v-tab>
          <v-tab data-testid="editor-tab-export" value="export" prepend-icon="mdi-export">Export</v-tab>
          <v-tab data-testid="editor-tab-info" value="info" prepend-icon="mdi-information-outline">Info</v-tab>
        </v-tabs>

        <div class="inspector-content">
          <section v-show="inspectorTab === 'edit'">
            <div class="panel-stack">
              <div class="control-group">
                <h2>Crop presets</h2>
                <div class="preset-grid">
                  <v-btn
                    v-for="preset in cropPresets"
                    :key="preset.label"
                    :data-testid="preset.testId"
                    size="small"
                    variant="outlined"
                    @click="applyCropPreset(preset.ratio)"
                  >
                    {{ preset.label }}
                  </v-btn>
                </div>
              </div>

              <CropGeometryPanel
                :crop="editor.operations.crop"
                :natural-size="editor.originalImage.naturalSize"
                @clear-crop="clearCrop"
                @set-crop="editor.setCrop"
              />

              <v-divider />

              <AdjustmentControls
                :adjustments="editor.operations.adjustments"
                @set-adjustment="editor.setAdjustment"
              />

              <div class="control-group">
                <h2>Filter</h2>
                <v-select
                  :model-value="editor.operations.filter"
                  :items="filterItems"
                  data-testid="filter-select"
                  item-title="title"
                  item-value="value"
                  density="comfortable"
                  hide-details
                  variant="outlined"
                  @update:model-value="editor.setFilter($event)"
                />
              </div>
            </div>
          </section>

          <section v-show="inspectorTab === 'export'">
            <div class="panel-stack">
              <ExportSettingsPanel
                :settings="exportSettings"
                @update:format="exportSettings.format = $event"
                @update:quality="exportSettings.quality = normalizeExportQuality($event)"
              />

              <div class="button-stack">
                <v-btn
                  data-testid="export-image-button"
                  color="primary"
                  prepend-icon="mdi-download"
                  @click="exportImage"
                >
                  Export {{ exportSettings.format.toUpperCase() }}
                </v-btn>
                <v-btn
                  data-testid="export-json-button"
                  variant="outlined"
                  prepend-icon="mdi-code-json"
                  @click="exportJson"
                >
                  Export JSON
                </v-btn>
                <v-btn
                  data-testid="export-package-button"
                  variant="outlined"
                  prepend-icon="mdi-package-variant-closed"
                  @click="exportPackage"
                >
                  Export package
                </v-btn>
              </div>
            </div>
          </section>

          <section v-show="inspectorTab === 'info'">
            <div class="panel-stack">
              <PrintReadinessPanel
                :alert-type="readinessAlertType"
                :output-size="outputSize"
                :readiness="printReadiness"
                :readiness-label="readinessLabel"
                :target-dpi="targetDpi"
                @update:target-dpi="targetDpi = normalizeDpi($event)"
              />

              <EditHistoryPanel
                :can-redo="editor.canRedo"
                :can-undo="editor.canUndo"
                :items="editHistory"
              />

              <OperationPipelinePanel :steps="operationPipeline" />
              <OperationsJsonPanel :json="editor.operationsJson" />
            </div>
          </section>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

import { useCropBox } from '../composables/useCropBox'
import { readFileAsDataUrl, readFileAsText, readImageSize } from '../lib/browserFiles'
import { canvasToBlob, downloadBlob, renderImageToCanvas } from '../lib/canvasRenderer'
import {
  createDefaultExportSettings,
  getExportMimeType,
  getExportQuality,
  getExportedImageFileName,
  normalizeExportQuality,
  type ExportSettings,
} from '../lib/exportSettings'
import { createExportPackageBlob, getExportPackageFileName } from '../lib/exportPackage'
import {
  describeOperationPipeline,
  deriveOutputSize,
  getPrintReadiness,
  neutralAdjustments,
  type AdjustmentKey,
  type FilterEffect,
} from '../lib/imageOperations'
import { useEditorStore } from '../stores/editorStore'
import AdjustmentControls from './editor/AdjustmentControls.vue'
import CropGeometryPanel from './editor/CropGeometryPanel.vue'
import EditHistoryPanel, { type EditHistoryItem } from './editor/EditHistoryPanel.vue'
import EditorCommandBar from './editor/EditorCommandBar.vue'
import EditorEmptyState from './editor/EditorEmptyState.vue'
import ExportSettingsPanel from './editor/ExportSettingsPanel.vue'
import OperationPipelinePanel from './editor/OperationPipelinePanel.vue'
import OperationsJsonPanel from './editor/OperationsJsonPanel.vue'
import PrintReadinessPanel from './editor/PrintReadinessPanel.vue'

const editor = useEditorStore()
const fileInput = ref<HTMLInputElement | null>(null)
const jsonInput = ref<HTMLInputElement | null>(null)
const previewCanvas = ref<HTMLCanvasElement | null>(null)
const viewMode = ref<'preview' | 'crop'>('preview')
const inspectorTab = ref<'edit' | 'export' | 'info'>('edit')
const isRendering = ref(false)
const hasPendingRender = ref(false)
const isDraggingFile = ref(false)
const targetDpi = ref(300)
const exportSettings = ref<ExportSettings>(createDefaultExportSettings())

const filterItems: { title: string; value: FilterEffect }[] = [
  { title: 'None', value: 'none' },
  { title: 'Greyscale', value: 'grayscale' },
  { title: 'Sepia', value: 'sepia' },
]

const cropPresets = [
  { label: 'Original', ratio: null, testId: 'crop-preset-original' },
  { label: '1:1', ratio: 1, testId: 'crop-preset-1-1' },
  { label: '4:5', ratio: 4 / 5, testId: 'crop-preset-4-5' },
  { label: '3:2', ratio: 3 / 2, testId: 'crop-preset-3-2' },
  { label: 'A4', ratio: 210 / 297, testId: 'crop-preset-a4' },
]

const outputSize = computed(() => {
  if (!editor.originalImage) {
    return { width: 0, height: 0 }
  }

  return deriveOutputSize(editor.operations, editor.originalImage.naturalSize)
})

const printReadiness = computed(() => getPrintReadiness(outputSize.value, targetDpi.value))
const operationPipeline = computed(() => describeOperationPipeline(editor.operations))
const editHistory = computed(() => {
  const items: EditHistoryItem[] = []

  if (editor.operations.crop) {
    items.push({
      id: 'crop',
      icon: 'mdi-crop',
      label: 'Crop',
      detail: `${editor.operations.crop.width} x ${editor.operations.crop.height} px output area`,
    })
  }

  const keys: AdjustmentKey[] = ['brightness', 'contrast', 'saturation', 'red', 'green', 'blue']

  for (const key of keys) {
    const value = editor.operations.adjustments[key]

    if (value !== neutralAdjustments[key]) {
      items.push({
        id: key,
        icon: adjustmentIcon(key),
        label: adjustmentLabel(key),
        detail: `${value}%`,
      })
    }
  }

  if (editor.operations.filter !== 'none') {
    items.push({
      id: 'filter',
      icon: editor.operations.filter === 'sepia' ? 'mdi-invert-colors' : 'mdi-circle-slice-8',
      label: `${filterLabel(editor.operations.filter)} filter`,
      detail: 'Rendered non-destructively during preview and export',
    })
  }

  return items
})

const readinessLabel = computed(() => {
  const labels = {
    excellent: 'Excellent',
    good: 'Good',
    caution: 'Caution',
    low: 'Low',
  } satisfies Record<typeof printReadiness.value.status, string>

  return labels[printReadiness.value.status]
})

const readinessAlertType = computed(() => {
  if (printReadiness.value.status === 'excellent' || printReadiness.value.status === 'good') {
    return 'success'
  }

  if (printReadiness.value.status === 'caution') {
    return 'warning'
  }

  return 'error'
})

const {
  cropBoxStyle,
  cropImage,
  cropStage,
  resizeHandles,
  applyCrop,
  applyCropPreset,
  clearCrop,
  startDrag,
  syncCropBoxFromOperations,
} = useCropBox({
  getCrop: () => editor.operations.crop,
  getSource: () => editor.originalImage,
  setCrop: (crop) => editor.setCrop(crop),
  showPreview: () => {
    viewMode.value = 'preview'
  },
})

watch(
  () => [editor.originalImage, editor.activeOperations, editor.operations] as const,
  () => {
    void renderPreview()
  },
  { deep: true },
)

watch(viewMode, async (mode) => {
  if (mode === 'crop') {
    await nextTick()
    syncCropBoxFromOperations()
  }
})

async function handleNativeFileInput(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) {
    return
  }

  await loadImageFile(file)
  input.value = ''
}

async function loadImageFile(file: File): Promise<void> {
  if (!file.type.startsWith('image/')) {
    editor.setError('Please choose a supported image file.')
    return
  }

  try {
    const dataUrl = await readFileAsDataUrl(file)
    const naturalSize = await readImageSize(dataUrl)
    editor.loadImage({
      dataUrl,
      fileName: file.name,
      naturalSize,
    })
    viewMode.value = 'preview'
    await nextTick()
    await renderPreview()
  } catch (error) {
    editor.setError(error instanceof Error ? error.message : 'Could not load the image.')
  }
}

async function handleOperationsImportInput(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) {
    return
  }

  try {
    editor.importOperationsJson(await readFileAsText(file))
    await nextTick()
    await renderPreview()
  } catch (error) {
    editor.setError(error instanceof Error ? error.message : 'Could not import operations JSON.')
  } finally {
    input.value = ''
  }
}

async function renderPreview(): Promise<void> {
  if (!editor.originalImage || !previewCanvas.value) {
    return
  }

  if (isRendering.value) {
    hasPendingRender.value = true
    return
  }

  isRendering.value = true
  hasPendingRender.value = false

  try {
    const rendered = await renderImageToCanvas(
      editor.originalImage.dataUrl,
      editor.activeOperations,
    )
    const canvas = previewCanvas.value
    canvas.width = rendered.width
    canvas.height = rendered.height
    const context = canvas.getContext('2d')
    context?.clearRect(0, 0, canvas.width, canvas.height)
    context?.drawImage(rendered, 0, 0)
    editor.setError(null)
  } catch (error) {
    editor.setError(error instanceof Error ? error.message : 'Could not render preview.')
  } finally {
    isRendering.value = false

    if (hasPendingRender.value) {
      void renderPreview()
    }
  }
}

function normalizeDpi(value: number): number {
  if (!Number.isFinite(value)) {
    return 300
  }

  return Math.min(Math.max(Math.round(value), 72), 600)
}

function filterLabel(filter: FilterEffect): string {
  return filterItems.find((item) => item.value === filter)?.title ?? filter
}

function adjustmentLabel(key: AdjustmentKey): string {
  return key.charAt(0).toUpperCase() + key.slice(1)
}

function adjustmentIcon(key: AdjustmentKey): string {
  if (key === 'brightness') {
    return 'mdi-white-balance-sunny'
  }

  if (key === 'contrast') {
    return 'mdi-contrast-circle'
  }

  if (key === 'saturation') {
    return 'mdi-palette'
  }

  return 'mdi-circle'
}

async function exportImage(): Promise<void> {
  if (!editor.originalImage) {
    return
  }

  try {
    const canvas = await renderImageToCanvas(editor.originalImage.dataUrl, editor.operations)
    const blob = await canvasToBlob(
      canvas,
      getExportMimeType(exportSettings.value.format),
      getExportQuality(exportSettings.value),
    )
    downloadBlob(
      blob,
      getExportedImageFileName(editor.originalImage.fileName, exportSettings.value.format),
    )
  } catch (error) {
    editor.setError(error instanceof Error ? error.message : 'Could not export image.')
  }
}

async function exportPackage(): Promise<void> {
  if (!editor.originalImage) {
    return
  }

  try {
    const canvas = await renderImageToCanvas(editor.originalImage.dataUrl, editor.operations)
    const imageBlob = await canvasToBlob(
      canvas,
      getExportMimeType(exportSettings.value.format),
      getExportQuality(exportSettings.value),
    )
    const imageFileName = getExportedImageFileName(
      editor.originalImage.fileName,
      exportSettings.value.format,
    )
    const operationsFileName = `${baseFileName(editor.originalImage.fileName)}-operations.json`
    const packageBlob = await createExportPackageBlob({
      imageBlob,
      imageFileName,
      operationsJson: editor.operationsJson,
      operationsFileName,
      sourceFileName: editor.originalImage.fileName,
    })

    downloadBlob(packageBlob, getExportPackageFileName(editor.originalImage.fileName))
  } catch (error) {
    editor.setError(error instanceof Error ? error.message : 'Could not export package.')
  }
}

function exportJson(): void {
  if (!editor.originalImage) {
    return
  }

  const blob = new Blob([editor.operationsJson], { type: 'application/json' })
  downloadBlob(blob, `${baseFileName(editor.originalImage.fileName)}-operations.json`)
}

function baseFileName(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '') || 'image'
}
</script>

<style scoped>
.editor-page {
  width: min(1480px, 100%);
  margin: 0 auto;
  padding: 22px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 18px;
}

.eyebrow {
  margin: 0 0 4px;
  color: #1b5ea8;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0;
  text-transform: uppercase;
}

h2,
p {
  margin: 0;
}

.native-file {
  display: none;
}

.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 368px;
  gap: 16px;
  align-items: start;
}

.workbench-main {
  min-width: 0;
  display: grid;
  gap: 14px;
}

.preview-panel,
.inspector-panel {
  background: #ffffff;
  border: 1px solid #d8e1ea;
  border-radius: 8px;
}

.preview-panel {
  min-height: 0;
  padding: 12px;
}

.preview-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.canvas-wrap,
.crop-wrap {
  min-height: clamp(430px, 66vh, 690px);
  display: grid;
  place-items: center;
  background:
    linear-gradient(45deg, #e8edf3 25%, transparent 25%),
    linear-gradient(-45deg, #e8edf3 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #e8edf3 75%),
    linear-gradient(-45deg, transparent 75%, #e8edf3 75%);
  background-color: #f8fafc;
  background-position:
    0 0,
    0 10px,
    10px -10px,
    -10px 0;
  background-size: 20px 20px;
  border-radius: 6px;
  overflow: auto;
}

.preview-canvas {
  max-width: 100%;
  max-height: 650px;
  width: auto;
  height: auto;
  box-shadow: 0 16px 38px rgb(23 32 38 / 15%);
  background: #ffffff;
}

.crop-wrap {
  gap: 16px;
  align-content: center;
  padding: 18px;
}

.crop-stage {
  position: relative;
  display: inline-block;
  max-width: 100%;
  line-height: 0;
  user-select: none;
}

.crop-image {
  display: block;
  max-width: 100%;
  max-height: 600px;
  width: auto;
  height: auto;
}

.crop-box {
  position: absolute;
  border: 2px solid #1b5ea8;
  background: rgb(27 94 168 / 14%);
  box-shadow: 0 0 0 9999px rgb(23 32 38 / 42%);
  cursor: move;
  touch-action: none;
}

.crop-box::before,
.crop-box::after {
  position: absolute;
  inset: 33.333% 0 auto;
  height: 1px;
  background: rgb(255 255 255 / 68%);
  content: "";
}

.crop-box::after {
  inset: 66.666% 0 auto;
}

.crop-handle {
  position: absolute;
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  background: #1b5ea8;
  border-radius: 50%;
}

.crop-handle--nw {
  top: -9px;
  left: -9px;
  cursor: nwse-resize;
}

.crop-handle--ne {
  top: -9px;
  right: -9px;
  cursor: nesw-resize;
}

.crop-handle--sw {
  bottom: -9px;
  left: -9px;
  cursor: nesw-resize;
}

.crop-handle--se {
  right: -9px;
  bottom: -9px;
  cursor: nwse-resize;
}

.crop-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.inspector-panel {
  display: grid;
  position: sticky;
  top: 16px;
  overflow: hidden;
}

.inspector-title {
  display: grid;
  gap: 2px;
  padding: 14px 16px 10px;
  border-bottom: 1px solid #e1e7ee;
}

.inspector-title strong {
  color: #172026;
  font-size: 0.96rem;
}

.inspector-title span {
  color: #66737d;
  font-size: 0.8rem;
}

.inspector-tabs {
  border-bottom: 1px solid #e1e7ee;
}

.inspector-content {
  max-height: calc(100vh - 158px);
  overflow: auto;
}

.control-group {
  display: grid;
  gap: 10px;
}

.control-group h2 {
  font-size: 1rem;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
}

.panel-stack,
.button-stack {
  display: grid;
  gap: 14px;
  padding: 16px;
}

.button-stack {
  padding: 0;
}

:deep(.v-btn) {
  letter-spacing: 0;
  text-transform: none;
}

@media (max-width: 1024px) {
  .workspace {
    grid-template-columns: 1fr;
  }

  .inspector-panel {
    position: static;
  }

  .inspector-content {
    max-height: none;
  }
}

@media (max-width: 720px) {
  .editor-page {
    padding: 14px;
  }

  .topbar,
  .preview-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .preview-panel {
    min-height: auto;
  }

  .canvas-wrap,
  .crop-wrap {
    min-height: 360px;
  }

  .preset-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .inspector-panel {
    display: flex;
    flex-direction: column;
    margin-bottom: 72px;
  }

  .inspector-tabs {
    order: 2;
    position: sticky;
    bottom: 0;
    z-index: 5;
    background: #ffffff;
    border-top: 1px solid #d8e1ea;
    border-bottom: 0;
  }

  .inspector-content {
    order: 1;
  }

  .panel-stack {
    padding: 14px;
  }
}
</style>
