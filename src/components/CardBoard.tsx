import { useState, useSyncExternalStore } from 'react'
import { layouts, type Layout } from '../data/layouts'
import type { Method } from '../data/methods'
import type { DrawnCard } from '../types/tarot'
import TarotCard from './TarotCard'
import CardDialog from './CardDialog'

type Props = { method: Method; cards: DrawnCard[]; reveal: (id: number) => void }
type Point = [number, number]

// 폭이 좁을 때는 가로로 펼친 원과 말발굽의 양끝을 세로로 세워 그림을 더 크게 표시한다.
const narrow = typeof window !== 'undefined' ? window.matchMedia('(max-width: 34rem)') : null
function subscribe(listener: () => void) {
  narrow?.addEventListener('change', listener)
  return () => narrow?.removeEventListener('change', listener)
}

// 카드 너비와 한 행 높이를 각각 한 단위로 삼는다. 원형은 시작점과 진행 방향을
// 그대로 두고 위아래 카드를 중앙에 가깝게 옮겨 종합 카드 한 장의 공간을 남긴다.
function centers(layout: Layout, count: number, compact: boolean): Point[] {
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

// 짧은 표시명만 별도로 두고 모달과 접근성 이름에는 원본 역할을 전부 사용한다.
function caption(method: Method, i: number) {
  const role = method.roles[i]
  if (i === 12) return '종합'
  if (!role) return String(i + 1)
  switch (method.layout) {
    case 'months': case 'calendar': return role.split('의')[0]
    case 'zodiac': return role.split(' ')[0]
    case 'seasons': return role.split('의')[0]
    case 'celtic': return ['현재', '도전', '과거', '미래', '목표', '기반', '태도', '환경', '희망·두려움', '결과'][i]
    case 'five': return ['과거', '현재', '장애물', '조언', '결과'][i]
    case 'cross': return ['중심', '과거', '변화', '목표', '기반'][i]
    case 'french': return ['유리한 요소', '장애물', '조언', '결과', '종합'][i]
    case 'relation3': return ['나', '상대방', '관계'][i]
    case 'relation5': return ['나', '상대방', '과거', '현재', '방향'][i]
    case 'relation6': return ['나', '상대방', '연결', '갈등', '조언', '방향'][i]
    case 'horseshoe': case 'horseshoeU':
      return method.label.includes('Kenner')
        ? ['과거', '현재', '미래', '태도', '환경', '장애물', '결과'][i]
        : ['과거', '현재', '숨은 영향', '장애물', '환경', '조언', '결과'][i]
    case 'pair':
      if (method.label === '내면 탐색') return ['인식하는 것', '미처 모르는 것'][i]
      if (method.label === '상황·조언') return ['현재 상황', '해결 방향·조언'][i]
      return role
    default: return role
  }
}

export default function CardBoard({ method, cards, reveal }: Props) {
  const [selected, setSelected] = useState<number>()
  const compact = useSyncExternalStore(subscribe, () => narrow?.matches ?? false, () => false)
  const points = centers(method.layout, cards.length, compact)
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const left = Math.min(...xs)
  const top = Math.min(...ys)
  const crossed = method.layout === 'overlap' || method.layout === 'celtic'
  const cols = Math.max(...xs) - left + (method.layout === 'overlap' ? 1.75 : 1)
  const rows = Math.max(...ys) - top + 1
  const position = (i: number) => method.roles[i].replace(/^해당 없음 · /, '') || (i + 1) + '번째 카드'

  return (
    <div className="board-space">
      {/* 라벨의 실제 높이는 카드 크기와 독립적으로 확보한다. 가로·세로 한도 중 작은 쪽에 맞춘다. */}
      <section className="board" aria-label="카드 배치" style={{
        '--card': `min(24rem, 100cqw / ${cols}, (100cqh - ${rows} * var(--gap)) / ${rows * 1.75})`,
        width: `calc(var(--card) * ${cols})`,
        height: `calc(var(--row) * ${rows})`,
      } as React.CSSProperties}>
        {cards.map((item, i) => {
          const [x, y] = points[i]
          const sideways = crossed && i === 1
          const label = caption(method, i)
          const offset = method.layout === 'overlap' ? (cols - 1) / 2 : x - left
          return (
            <div key={item.card.id} className={'board-slot' + (sideways ? ' sideways' : '')}
              style={{
                left: (offset + .5) / cols * 100 + '%',
                top: (y - top + .5) / rows * 100 + '%',
              }}>
              <TarotCard drawn={item} position={position(i)}
                onClick={() => item.isRevealed ? setSelected(i) : reveal(item.card.id)} />
              <span aria-hidden="true" className={crossed && i === 0 ? 'caption upper' : 'caption'}>{label}</span>
              {item.isRevealed && (
                <div aria-hidden="true" className="card-info" style={{
                  // 가장자리 카드의 설명도 보드 안쪽으로 밀어 넣는다.
                  left: cols < 2 ? '50%' : `clamp(calc(7rem - ${offset} * var(--card)), 50%, calc(${cols - offset} * var(--card) - 7rem))`,
                }}>
                  <strong>{item.card.nameKo} · {item.orientation === 'upright' ? '정위치' : '역위치'}</strong>
                  {method.roles[i] && <span>{position(i)}</span>}
                </div>
              )}
            </div>
          )
        })}
      </section>
      {selected !== undefined && <CardDialog item={cards[selected]} position={position(selected)}
        onClose={() => setSelected(undefined)} />}
    </div>
  )
}
