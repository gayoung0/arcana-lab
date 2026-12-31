import type { CardData, DrawnCard } from '../types/tarot'

// 요청한 수량만큼 뽑은 순서대로 반환한다. 각 카드의 방향은 공개하기 전에 결정해 둔다.
export function drawCards(deck: readonly CardData[], count: number, includeReversed = true): DrawnCard[] {
  // 소수나 NaN은 반복 횟수를 잘못 결정하고, 덱보다 많이 뽑으면 후보가 소진된다.
  if (!Number.isInteger(count) || count < 1 || count > deck.length) {
    throw new RangeError('추첨 수량은 덱의 카드 수 이하인 양의 정수여야 합니다.')
  }

  // splice는 배열을 직접 바꾸므로 후보 배열만 복사한다. 공유하는 카드 객체는 수정하지 않는다.
  const remaining = [...deck]
  const drawn: DrawnCard[] = []

  while (drawn.length < count) {
    // 매번 남은 장수를 기준으로 0부터 마지막 인덱스까지 중 하나를 고른다.
    const index = Math.floor(Math.random() * remaining.length)
    // splice로 뽑은 카드를 후보에서 빼서 중복을 막는다. [card]는 반환된 배열의 첫 요소를 받는다.
    const [card] = remaining.splice(index, 1)
    drawn.push({
      card,
      // 카드 선택과 별개로 매번 새 난수를 뽑아 두 방향에 각각 50% 확률을 준다.
      orientation: !includeReversed || Math.random() < 0.5 ? 'upright' : 'reversed',
      isRevealed: false,
    })
  }

  return drawn
}
