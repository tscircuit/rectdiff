import type { Placed3D, XYRect } from "../rectdiff-types"

export function allLayerNode(params: {
  layerCount: number
  placed: Placed3D[]
}): XYRect[][] {
  if (params.layerCount <= 0) return []
  const out: XYRect[][] = Array.from({ length: params.layerCount }, () => [])
  for (const p of params.placed) {
    if (p.zLayers.length < params.layerCount) continue
    const uniqueValidLayers = new Set<number>()
    for (const z of p.zLayers) {
      if (Number.isInteger(z) && z >= 0 && z < params.layerCount) {
        uniqueValidLayers.add(z)
      }
    }
    if (uniqueValidLayers.size === params.layerCount) {
      for (const z of uniqueValidLayers) out[z]!.push(p.rect)
    }
  }
  return out
}
