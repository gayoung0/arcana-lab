import { meanings } from '../data/meanings'
import type { CardData, Orientation } from '../types/tarot'

type CardDescriptionProps = {
  card: CardData
  orientation: Orientation
}

// 추첨이나 공개 상태에 의존하지 않아 사전에서도 카드와 방향만 전달하면 된다.
export default function CardDescription({ card, orientation }: CardDescriptionProps) {
  const meaning = meanings[card.id]
  const { keywords, details } = meaning[orientation]

  return (
    <article className="card-description">
      <h2>{card.nameKo} <span lang="en">{card.nameEn}</span> · {orientation === 'upright' ? '정위치' : '역위치'}</h2>
      <h3>핵심 주제</h3>
      <p>{meaning.theme}</p>
      <h3>전체적인 의미</h3>
      <p>{meaning.overview}</p>
      <h3>핵심 키워드</h3>
      <p>{keywords.join(', ')}</p>
      <h3>세부 해석</h3>
      <ul>
        {details.map(detail => <li key={detail}>{detail}</li>)}
      </ul>
    </article>
  )
}
