import type { DrawnCard } from '../types/tarot'
import './TarotCard.scss'

type TarotCardProps = {
  drawn: DrawnCard
  position: number
  onReveal: () => void
}

export default function TarotCard({ drawn, position, onReveal }: TarotCardProps) {
  const { card, orientation, isRevealed } = drawn

  // 회전하는 요소를 계속 유지해야 React가 공개 상태를 바꿀 때 CSS가 두 각도 사이를 이어 준다.
  return (
    <div className="card-scene">
      <div className={isRevealed ? 'card-flip card-flip--revealed' : 'card-flip'}>
        {/* 뒷면은 회전 중에도 남겨 두되 공개 즉시 중복 입력과 화면 읽기 안내를 막는다. */}
        <button
          type="button"
          className="tarot-card tarot-card--back"
          aria-label={`${position}번째 카드 공개`}
          disabled={isRevealed}
          aria-hidden={isRevealed}
          onClick={onReveal}
        />
        {/* 공개 전과 재추첨 직후에는 앞면을 DOM에서 빼서 그림과 이름이 노출되지 않게 한다. */}
        {isRevealed && (
          <div className="tarot-card tarot-card--front">
            <img
              className={orientation === 'reversed' ? 'tarot-card__image tarot-card__image--reversed' : 'tarot-card__image'}
              src={card.imagePath}
              alt={`${card.nameKo} 카드 그림`}
            />
            <span className="tarot-card__number">{card.id}</span>
            <strong>{card.nameKo}</strong>
            <span lang="en">{card.nameEn}</span>
            <span className="tarot-card__orientation">
              {orientation === 'upright' ? '정위치' : '역위치'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
