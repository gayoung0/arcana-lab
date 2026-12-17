export type CardData = {
  readonly id: number // 메이저 아르카나 번호를 고유 ID로 사용한다.
  readonly nameKo: string
  readonly nameEn: string
}

export type DrawnCard = {
  readonly card: CardData
  readonly orientation: 'upright' | 'reversed'
  readonly isRevealed: boolean
}
