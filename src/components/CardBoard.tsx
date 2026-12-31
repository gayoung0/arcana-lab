import { Fragment, useState } from 'react'
import { layouts, type Layout } from '../data/layouts'
import type { DrawnCard } from '../types/tarot'
import TarotCard from './TarotCard'

type Props = { layout: Layout; cards: DrawnCard[]; reveal: (id: number) => void }

export default function CardBoard({ layout, cards, reveal }: Props) {
  // 터치로 고정한 정보는 한 장만 유지하고 공개 여부와는 별도로 관리한다.
  const [selected, setSelected] = useState<number>()
  const points = layouts[layout].slice(0, cards.length)
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const left = Math.min(...xs)
  const top = Math.min(...ys)
  const crossed = layout === 'overlap' || layout === 'celtic'
  // 사전의 카드 중심과 원형 반지름을 같은 비율로 확대·축소한다.
  const pad = crossed ? 32 : 20
  const width = Math.max(...xs) - left + pad * 2
  const height = Math.max(...ys) - top + 64

  return (
    <div className="board-space">
      <section className="board" aria-label="카드 배치"
        style={{ aspectRatio: width / height, maxWidth: width * (cards.length <= 3 ? 10 : 7),
          // 데스크톱에서는 조작 영역을 제외한 부모 높이(cqh)로 너비의 상한도 계산한다.
          width: `min(96%, var(--board-height, 1000rem) * ${width / height})` }}>
        {cards.map((item, i) => {
          const { card, orientation, isRevealed } = item
          const x = (xs[i] - left + pad) / width * 100
          const y = (ys[i] - top + 32) / height * 100
          const sideways = crossed && i === 1
          return (
            <Fragment key={card.id}>
              <div className="board-slot" style={{
                left: x + '%', top: y + '%', width: 32 / width * 100 + '%',
                transform: sideways ? 'rotate(90deg)' : undefined,
              }}>
                <TarotCard drawn={item} position={i + 1}
                  onReveal={() => { setSelected(undefined); reveal(card.id) }}
                  onInfo={() => setSelected(current => current === card.id ? undefined : card.id)}
                  onDismiss={() => setSelected(undefined)} />
                <span className="slot-number">{i + 1}</span>
              </div>
              {/* 회전과 겹침의 영향을 받지 않게 정보창은 카드 바깥에서 같은 중심을 사용한다. */}
              {isRevealed && (
                <div aria-hidden="true" className={selected === card.id ? 'card-info visible' : 'card-info'}
                  style={{
                    left: `clamp(4.5rem, ${x}%, 100% - 4.5rem)`,
                    top: `clamp(3.6rem, ${y}%, 100% - 3.6rem)`,
                    width: (sideways ? 56 : 32) / width * 100 + '%',
                  }}>
                  <span>{card.id}번</span>
                  <strong>{card.nameKo}</strong>
                  <span lang="en">{card.nameEn}</span>
                  <span>{orientation === 'upright' ? '정위치' : '역위치'}</span>
                </div>
              )}
            </Fragment>
          )
        })}
      </section>
    </div>
  )
}
