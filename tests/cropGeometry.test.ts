import {
  constrainDisplayCrop,
  displayCropToNaturalCrop,
  getDefaultNaturalCrop,
  naturalCropToDisplayCrop,
} from '../src/lib/cropGeometry'

describe('crop geometry helpers', () => {
  it('creates a default natural crop inset from the image edges', () => {
    expect(getDefaultNaturalCrop({ width: 1000, height: 800 })).toEqual({
      x: 150,
      y: 120,
      width: 700,
      height: 560,
    })
  })

  it('converts natural-pixel crop rectangles to display coordinates', () => {
    expect(
      naturalCropToDisplayCrop(
        { x: 100, y: 50, width: 500, height: 300 },
        { width: 1000, height: 800 },
        { width: 500, height: 400 },
      ),
    ).toEqual({ x: 50, y: 25, width: 250, height: 150 })
  })

  it('converts display crop rectangles back to natural image pixels', () => {
    expect(
      displayCropToNaturalCrop(
        { x: 50, y: 25, width: 250, height: 150 },
        { width: 1000, height: 800 },
        { width: 500, height: 400 },
      ),
    ).toEqual({ x: 100, y: 50, width: 500, height: 300 })
  })

  it('keeps display crop boxes inside the stage with a minimum size', () => {
    expect(
      constrainDisplayCrop(
        { x: -30, y: 390, width: 900, height: 8 },
        { width: 500, height: 400 },
        48,
      ),
    ).toEqual({ x: 0, y: 352, width: 500, height: 48 })
  })
})
