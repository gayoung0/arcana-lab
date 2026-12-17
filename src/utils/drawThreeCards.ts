import type { CardData, DrawnCard } from '../types/tarot'

export function drawThreeCards(deck: readonly CardData[]): DrawnCard[] {
  const remaining = [...deck]
  const drawn: DrawnCard[] = []

  if (remaining.length < 3) {
    throw new Error('추첨하려면 카드가 3장 이상 필요합니다.')
  }

  while (drawn.length < 3) {
    const index = Math.floor(Math.random() * remaining.length)
    const [card] = remaining.splice(index, 1)
    drawn.push({
      card,
      orientation: Math.random() < 0.5 ? 'upright' : 'reversed',
      isRevealed: false,
    })
  }

  return drawn
}
