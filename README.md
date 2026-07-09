# LiveArt Image Editor

Browser-based image editor for print-prep style workflows. The implementation focuses on a replayable edit model: the original image stays immutable, while crop, adjustments, filters, and exports are derived from versioned operations.

## Run

```bash
npm i
npm run dev
```

Open the local URL printed by Vite, usually `http://127.0.0.1:5173/`.

## What is included

- Image upload from local files.
- Drag-and-drop image upload.
- Minimal workbench UI with a central canvas, compact command bar, and Edit / Export / Info inspector tabs.
- Crop box with move/resize handles.
- Crop presets for Original, 1:1, 4:5, 3:2, and A4 ratios.
- Precise crop geometry controls for X, Y, width, and height in natural image pixels.
- Live brightness, contrast, saturation, red, green, and blue channel sliders.
- Original preview toggle and reset without mutating the uploaded source.
- Undo and redo for edit operations.
- Compact edit history rail summarizing active crop, RGB, filter, and undo/redo state.
- Print-readiness panel with output dimensions, target DPI, and quality warning.
- Visible operation pipeline showing how the result is derived from the original.
- PNG, JPEG, and WebP export rendered from the original image through the operation pipeline.
- Export quality control for lossy formats.
- ZIP package export containing the rendered image, operations JSON, and manifest.
- Bonus filters: greyscale and sepia.
- Bonus JSON export describing replayable operations.
- Bonus JSON import for replaying operations on the currently loaded original.

## Submission notes

All required items are implemented:

- Upload: local image file upload plus drag-and-drop.
- Crop: visual crop mode, presets, and exact natural-pixel geometry fields.
- Live adjustments: brightness, contrast, saturation, plus extra red, green, and blue channel controls.
- Reset / original: the uploaded source stays immutable; preview/export are derived from stored operations.
- Export: PNG, JPEG, and WebP downloads.

Bonus attempted:

- Filters: greyscale and sepia.
- Operations JSON: export/import uses a replayable `version: 1` operations list. Applying that JSON to the same original reproduces the crop, adjustments, RGB channel changes, and filter.

Extra work beyond the task:

- Undo/redo, operation pipeline preview, edit history, print-readiness metrics, ZIP package export, responsive workbench UI, and unit/E2E coverage.

## Key decisions

The original image is stored separately from edits in Pinia. Edits are modeled as operations:

```json
{
  "version": 1,
  "source": {
    "fileName": "poster.jpg",
    "naturalSize": { "width": 1200, "height": 800 }
  },
  "operations": [
    { "type": "crop", "unit": "px", "rect": { "x": 12, "y": 20, "width": 320, "height": 240 } },
    { "type": "brightness", "value": 115, "unit": "percent" },
    { "type": "contrast", "value": 94, "unit": "percent" },
    { "type": "saturation", "value": 122, "unit": "percent" },
    { "type": "red", "value": 108, "unit": "percent" },
    { "type": "green", "value": 91, "unit": "percent" },
    { "type": "filter", "value": "grayscale" }
  ]
}
```

Crop coordinates are stored in natural image pixels, not viewport pixels. Preview and export both derive pixels from the untouched source image using the same operation model, so JSON replay can reproduce the result.

JSON import deliberately replays operations onto the currently loaded image instead of replacing the original. That keeps the app non-destructive and mirrors how a production editor would apply a saved recipe to a source asset.

Print readiness is intentionally advisory: it does not pretend to solve CMYK/profile management in a browser. It gives immediate signal about output pixel dimensions and practical size at the selected DPI, which is valuable for print-prep review.

The crop UI is intentionally lightweight instead of adding a larger cropper dependency. For a larger production app, I would evaluate `cropperjs` or a custom canvas interaction layer if requirements expand to zoom/pan, rotation, keyboard nudging, or strict prepress overlays.

## Testing

The pure operation model and Pinia store are covered with Vitest:

- default non-destructive operation state
- CSS/canvas filter generation
- crop clamping and aspect-ratio crop generation
- output dimension and print-readiness derivation
- JSON export/import replay
- store reset, undo, redo, and original preservation

The browser workflow is covered with Playwright:

- upload a local image
- apply a crop preset
- edit crop geometry in natural pixels
- adjust brightness with numeric precision input
- apply a filter
- inspect replayable JSON
- inspect the visible operation pipeline
- undo and redo the filter operation
- download the JSON recipe
- reset and import the downloaded JSON recipe
- switch export format and download the rendered image
- download a ZIP package containing image, operations, and manifest

Run:

```bash
npm test
npm run test:e2e
npm run build
npm run check
```

`npm run check` runs unit tests, production build, and the E2E smoke test.

## Structure

```text
src/lib/imageOperations.ts       Pure operation model, JSON replay, print metrics
src/lib/cropGeometry.ts          Natural/display crop coordinate conversion helpers
src/lib/exportSettings.ts        Export format, quality, MIME, and filename helpers
src/lib/exportPackage.ts         ZIP packaging for image + JSON + manifest deliverables
src/lib/canvasRenderer.ts        Canvas preview/export pipeline with RGB rendering
src/lib/browserFiles.ts          FileReader and image-dimension helpers
src/stores/editorStore.ts        Pinia state, history, import/export orchestration
src/composables/useCropBox.ts    Crop box refs, pointer interaction, presets, and cleanup
src/components/ImageEditor.vue   Workbench orchestration and feature wiring
src/components/editor/*          Focused command, history, and control-panel components
tests/*.test.ts                  Unit coverage for model, store, and file helpers
tests/e2e/editor.spec.ts         Browser-level workflow coverage
```

## Trade-offs and next steps

This submission stays client-only and avoids server upload, which keeps the original file private and makes `npm i && npm run dev` straightforward. The main trade-off is that very large images are rendered on the main thread; for production-scale print assets I would move rendering to `OffscreenCanvas` in a worker and add tiling/progress feedback.

The next strongest print-specific additions would be bleed/safe-area overlays, output size in mm/inches, color profile warnings, and export presets for JPEG/WebP/PDF depending on target workflow.
