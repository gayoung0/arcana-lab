import { useSyncExternalStore } from 'react'
import { layouts, type Layout } from '../data/layouts'

type Point = [number, number]

// 폭이 좁을 때는 가로로 펼친 원과 말발굽의 양끝을 세로로 세워 그림을 더 크게 표시한다.
const narrow = typeof window !== 'undefined' ? window.matchMedia('(max-width: 34rem)') : null
function subscribe(listener: () => void) {
  narrow?.addEventListener('change', listener)
  return () => narrow?.removeEventListener('change', listener)
}

// 카드 너비와 한 행 높이를 각각 한 단위로 삼는다. 원형은 시작점과 진행 방향을
// 그대로 두고 위아래 카드를 중앙에 가깝게 옮겨 종합 카드 한 장의 공간을 남긴다.
export function useBoardPoints(layout: Layout, count: number): Point[] {
  const compact = useSyncExternalStore(subscribe, () => narrow?.matches ?? false, () => false)
  const edge = compact ? 2.24 : 3
  const peak = compact ? 1.9 : 1.25
  const shoulder = compact ? 1.74 : 1.18
  const ring: Point[] = [
    [0, -peak], [1.12, -shoulder], [2.24, -1], [edge, 0], [2.24, 1], [1.12, shoulder],
    [0, peak], [-1.12, shoulder], [-2.24, 1], [-edge, 0], [-2.24, -1], [-1.12, -shoulder],
  ]
  return layouts[layout].slice(0, count).map(([x, y], i) => {
    if (layout === 'months' || layout === 'zodiac') {
      if (i === 12) return [0, 0]
      // 월별은 위에서 시계 방향, 황도는 왼쪽(인덱스 9)에서 반시계 방향이다.
      return ring[layout === 'months' ? i : (21 - i) % 12]
    }
    if (layout === 'horseshoe' || layout === 'horseshoeU') {
      if (!compact) return [(i - 3) * 1.1, y / 70]
      const side = Math.abs(i - 3)
      return [Math.sign(i - 3) * [0, 1.12, 2.24, 2.32][side], Math.sign(y) * [0, .35, 1, 2.07][side]]
    }
    if (layout === 'celtic') return [x / (compact ? 40 : 32), i === 1 ? 0 : y / 64]
    if (layout === 'overlap') return [0, 0]
    return [x / 40, y / 64]
  })
}
