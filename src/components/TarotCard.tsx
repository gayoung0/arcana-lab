import type { DrawnCard } from '../types/tarot'
import './TarotCard.scss'

type Props = { drawn: DrawnCard; position: string; onClick: () => void }

export default function TarotCard({ drawn, position, onClick }: Props) {
  const { card, orientation, isRevealed } = drawn
  const direction = orientation === 'upright' ? '정위치' : '역위치'
  // 양면을 하나의 버튼 안에서 회전시켜 공개 후에도 키보드 포커스를 유지한다.
  return (
    <button className="card-scene" onClick={onClick}
      aria-label={isRevealed ? position + ' · ' + card.nameKo + ' · ' + direction + ' 상세 보기' : position + ' 공개'}
      aria-haspopup={isRevealed ? 'dialog' : undefined}>
      <span className={isRevealed ? 'card-flip card-flip--revealed' : 'card-flip'}>
        <span className="tarot-card tarot-card--back" aria-hidden="true" />
        {/* 공개 전에는 그림이나 이름이 DOM에 노출되지 않게 한다. */}
        {isRevealed && <img className="tarot-card tarot-card--front"
          data-orientation={orientation} src={card.imagePath} alt="" />}
      </span>
    </button>
  )
}
