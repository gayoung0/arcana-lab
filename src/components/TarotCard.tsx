import type { DrawnCard } from '../types/tarot'
import './TarotCard.scss'

type TarotCardProps = {
  drawn: DrawnCard
  position: number
  onReveal: () => void
}

export default function TarotCard({ drawn, position, onReveal }: TarotCardProps) {
  const { card, orientation, isRevealed } = drawn

  if (!isRevealed) {
    return (
      <button
        type="button"
        className="tarot-card tarot-card--back"
        aria-label={`${position}번째 카드 공개`}
        onClick={onReveal}
      />
    )
  }

  return (
    <div className="tarot-card">
      <span className="tarot-card__number">{card.id}</span>
      <strong>{card.nameKo}</strong>
      <span lang="en">{card.nameEn}</span>
      <span className="tarot-card__orientation">
        {orientation === 'upright' ? '정위치' : '역위치'}
      </span>
    </div>
  )
}
