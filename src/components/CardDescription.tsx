import { useState } from 'react'
import { meanings } from '../data/meanings'
import type { CardData, Orientation } from '../types/tarot'

type Props = { card: CardData; orientation: Orientation }

export default function CardDescription({ card, orientation }: Props) {
  // 내용 페이지만 이 컴포넌트에서 관리해 방향을 바꿔도 보던 쪽을 유지한다.
  const [page, setPage] = useState<'meaning' | 'symbols'>('meaning')
  const first = page === 'meaning'
  const meaning = meanings[card.id]
  const { keywords, details } = meaning[orientation]

  return (
    <article className="card-description">
      <h1><small>{card.id}번</small> {card.nameKo} <span lang="en">{card.nameEn}</span></h1>
      <div className="book-controls">
        <h2 aria-live="polite">{first ? '카드 의미' : '그림 속 상징'}</h2>
        <button aria-label="이전 페이지" disabled={first} onClick={() => setPage('meaning')}>‹</button>
        <span>{first ? 1 : 2} / 2</span>
        <button aria-label="다음 페이지" disabled={!first} onClick={() => setPage('symbols')}>›</button>
      </div>
      {/* 바뀐 본문만 다시 그려 전환 효과를 시작한다. 이미지와 조작 버튼은 그대로 둔다. */}
      <div key={page} className={`book-page ${page}`}>
        {first ? (
          <>
            <h3>핵심 주제</h3>
            <p>{meaning.theme}</p>
            <h3>전체적인 의미</h3>
            <p>{meaning.overview}</p>
            <div key={orientation} className="direction-text">
              <h3>핵심 키워드</h3>
              <p>{keywords.join(', ')}</p>
              <h3>세부 해석</h3>
              <ul>{details.map(detail => <li key={detail}>{detail}</li>)}</ul>
            </div>
          </>
        ) : (
          <dl>
            {meaning.symbols.map(({ symbol, meaning }) => (
              <div key={symbol}><dt>{symbol}</dt><dd>{meaning}</dd></div>
            ))}
          </dl>
        )}
      </div>
    </article>
  )
}
