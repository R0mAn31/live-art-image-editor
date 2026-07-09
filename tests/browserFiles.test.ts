import { readFileAsDataUrl, readFileAsText, readImageSize } from '../src/lib/browserFiles'

describe('browser file helpers', () => {
  it('reads a browser file as a data URL', async () => {
    const file = new File(['hello'], 'sample.txt', { type: 'text/plain' })

    await expect(readFileAsDataUrl(file)).resolves.toBe('data:text/plain;base64,aGVsbG8=')
  })

  it('reads a browser file as text', async () => {
    const file = new File(['{"version":1}'], 'operations.json', {
      type: 'application/json',
    })

    await expect(readFileAsText(file)).resolves.toBe('{"version":1}')
  })

  it('reads natural image dimensions from a source string', async () => {
    const OriginalImage = globalThis.Image

    class MockImage {
      naturalWidth = 2400
      naturalHeight = 1600
      onload: (() => void) | null = null
      onerror: (() => void) | null = null

      set src(_source: string) {
        queueMicrotask(() => this.onload?.())
      }
    }

    globalThis.Image = MockImage as unknown as typeof Image

    await expect(readImageSize('data:image/svg+xml;base64,abc')).resolves.toEqual({
      width: 2400,
      height: 1600,
    })

    globalThis.Image = OriginalImage
  })
})
