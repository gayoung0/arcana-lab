import { meanings } from '../data/meanings'
import type { CardData, Orientation } from '../types/tarot'

type CardDescriptionProps = {
  card: CardData
  orientation: Orientation
  summary?: boolean
  children?: React.ReactNode
}

// 추첨이나 공개 상태에 의존하지 않아 사전에서도 카드와 방향만 전달하면 된다.
export default function CardDescription({ card, orientation, summary, children }: CardDescriptionProps) {
  const meaning = meanings[card.id]
  const { keywords, details } = meaning[orientation]

  return (
    <article className="card-description">
      <h2>{!summary && `${card.id}번 `}{card.nameKo} <span lang="en">{card.nameEn}</span> · {orientation === 'upright' ? '정위치' : '역위치'}</h2>
      <h3>핵심 주제</h3>
      <p>{meaning.theme}</p>
      {/* 두 화면 모두 같은 원문을 사용하고 상세 화면에서만 전체 설명과 상징을 펼친다. */}
      {!summary && <><h3>전체적인 의미</h3><p>{meaning.overview}</p></>}
      <h3>핵심 키워드</h3>
      <p>{keywords.join(', ')}</p>
      {!summary && (
        <>
          <h3>세부 해석</h3>
          <ul>
            {details.map(detail => <li key={detail}>{detail}</li>)}
          </ul>
          <h3>그림 속 상징</h3>
          <dl>
            {meaning.symbols.map(({ symbol, meaning }) => (
              <div key={symbol}><dt>{symbol}</dt><dd>{meaning}</dd></div>
            ))}
          </dl>
        </>
      )}
      {children}
    </article>
  )
}
