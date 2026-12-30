// 여러 회차가 공유하는 원본 정보다. readonly로 필드에 다시 값을 쓰는 실수를 타입 검사에서 잡는다.
export type CardData = {
  readonly id: number // 메이저 아르카나 번호를 고유 ID로 사용한다.
  readonly nameKo: string
  readonly nameEn: string
  // Vite는 public 폴더를 사이트 루트에서 제공하므로 경로에 public을 넣지 않는다.
  readonly imagePath: string
}

// 추첨 결과와 설명이 같은 방향 이름을 사용해야 별도의 변환 없이 해석을 찾을 수 있다.
export type Orientation = 'upright' | 'reversed'

type DirectionMeaning = {
  readonly keywords: readonly string[]
  readonly details: readonly string[]
}

// 주제와 상징은 방향에 관계없이 공유한다. Record는 두 방향의 해석이 모두 있는지 검사한다.
export type CardMeaning = {
  readonly theme: string
  readonly overview: string
  readonly symbols: readonly { symbol: string; meaning: string }[]
} & Readonly<Record<Orientation, DirectionMeaning>>

// 방향은 추첨 때 정해지고 공개 여부는 이후에 바뀌므로 두 값을 별도로 관리한다.
export type DrawnCard = {
  readonly card: CardData
  readonly orientation: Orientation
  readonly isRevealed: boolean
}
