import { describe, expect, test } from "bun:test"
import { projectToUncoveredSegments } from "../lib/solvers/GapFillSolver/projectToUncoveredSegments"
import {
  canonicalizeLayerOrder,
  obstacleToXYRect,
} from "../lib/solvers/RectDiffSeedingSolver/layers"
import { allLayerNode } from "../lib/utils/buildHardPlacedByLayer"
import { parseZFilterInput } from "../lib/utils/z-filter"

describe("z-filter, projectToUncoveredSegments, layers, and buildHardPlacedByLayer edge cases", () => {
  test("parseZFilterInput rejects space-merged digits and trailing commas while accepting CRLF", () => {
    expect(parseZFilterInput("1 2")).toBeNull()
    expect(parseZFilterInput("0 1")).toBeNull()
    expect(parseZFilterInput("1,")).toBeNull()
    expect(parseZFilterInput("1,\r\n 2")).toEqual([1, 2])
  })

  test("projectToUncoveredSegments returns empty array for zero-length degenerate primary edges", () => {
    const degenerate = {
      parent: {
        capacityMeshNodeId: "n0",
        center: { x: 0, y: 0 },
        width: 1,
        height: 1,
        layer: "top",
        availableZ: [0],
      },
      facingDirection: "x+" as const,
      start: { x: 5, y: 5 },
      end: { x: 5, y: 5 },
      z: 0,
    }
    expect(projectToUncoveredSegments(degenerate, [])).toEqual([])
  })

  test("obstacleToXYRect rejects non-finite or non-positive dimensions and canonicalizeLayerOrder handles empty names", () => {
    expect(
      obstacleToXYRect({
        type: "rect",
        layers: ["top"],
        center: { x: 0, y: 0 },
        width: Number.NaN,
        height: 1,
        connectedTo: [],
      }),
    ).toBeNull()
    expect(
      obstacleToXYRect({
        type: "rect",
        layers: ["top"],
        center: { x: 0, y: 0 },
        width: -2,
        height: 1,
        connectedTo: [],
      }),
    ).toBeNull()
    expect(
      obstacleToXYRect({
        type: "rect",
        layers: ["top"],
        center: { x: Number.POSITIVE_INFINITY, y: 0 },
        width: 2,
        height: 1,
        connectedTo: [],
      }),
    ).toBeNull()
    expect(canonicalizeLayerOrder(["bottom", "", "top"])).toEqual([
      "top",
      "",
      "bottom",
    ])
  })

  test("allLayerNode deduplicates zLayers and guards out-of-range layer indexes", () => {
    const rectA = { x: 0, y: 0, width: 1, height: 1 }
    const rectB = { x: 2, y: 0, width: 1, height: 1 }
    const rectC = { x: 4, y: 0, width: 1, height: 1 }
    const result = allLayerNode({
      layerCount: 2,
      placed: [
        // Duplicate layer 0 should NOT be treated as spanning all 2 layers.
        { rect: rectA, zLayers: [0, 0] },
        // Out-of-range layer index 5 must not crash or count as a valid board layer.
        { rect: rectB, zLayers: [0, 5] },
        // Valid through-board rect with duplicate zLayers still adds once per layer.
        { rect: rectC, zLayers: [0, 1, 1] },
      ],
    })
    expect(result).toEqual([[rectC], [rectC]])
  })
})
