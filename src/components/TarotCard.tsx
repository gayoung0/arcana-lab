import type { DrawnCard } from '../types/tarot'
import './TarotCard.scss'

type TarotCardProps = {
  drawn: DrawnCard
  position: number
  onReveal: () => void
  onInfo: () => void
  onDismiss: () => void
}

export default function TarotCard({ drawn, position, onReveal, onInfo, onDismiss }: TarotCardProps) {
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
          <button
            type="button"
            className="tarot-card tarot-card--front"
            aria-label={`${position}번째 카드 정보 · ${card.id}번 ${card.nameKo} ${card.nameEn} · ${orientation === 'upright' ? '정위치' : '역위치'}`}
            onBlur={onDismiss}
            onClick={event => {
              // 마우스는 호버만 사용한다. 터치·보조 입력은 다시 눌러 정보를 닫을 수 있다.
              if ('pointerType' in event.nativeEvent && event.nativeEvent.pointerType === 'mouse') return
              onInfo()
            }}
          >
            <img
              className="tarot-card__image"
              data-orientation={orientation}
              src={card.imagePath}
              alt={`${card.nameKo} 카드 그림`}
            />
          </button>
        )}
      </div>
    </div>
  )
}
