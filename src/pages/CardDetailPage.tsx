import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import CardDescription from '../components/CardDescription'
import { majorArcana } from '../data/majorArcana'
import type { CardData, Orientation } from '../types/tarot'

export default function CardDetailPage() {
  // 번호 전체를 비교해 '1abc' 같은 값이 1번으로 해석되지 않게 한다.
  const { id } = useParams()
  const [params] = useSearchParams()
  const index = majorArcana.findIndex(item => String(item.id) === id)
  const card = majorArcana[index]
  const initial = params.get('orientation') === 'reversed' ? 'reversed' : 'upright'
  const previous = majorArcana[index - 1]
  const next = majorArcana[index + 1]

  return (
    <main className="guide card-reader">
      {/* 카드 간 이동은 방향 쿼리 없이 새 주소로 이동한다. 양 끝에는 이동 링크를 만들지 않는다. */}
      <nav className="card-nav" aria-label="카드 탐색">
        {card && (previous
          ? <Link to={`/guide/cards/${previous.id}`}>← 이전 카드</Link>
          : <button disabled>← 이전 카드</button>)}
        <Link to="/guide/cards">카드 목록으로</Link>
        {card && (next
          ? <Link to={`/guide/cards/${next.id}`}>다음 카드 →</Link>
          : <button disabled>다음 카드 →</button>)}
      </nav>
      {/* 카드나 진입 방향이 달라질 때만 회전 각도와 설명 페이지를 함께 초기화한다. */}
      {card ? <Detail key={`${id}-${initial}`} card={card} initial={initial} /> : <h1>카드를 찾을 수 없습니다.</h1>}
    </main>
  )
}

function Detail({ card, initial }: { card: CardData; initial: Orientation }) {
  // 누적 각도에서 방향을 구하면 연속 입력에도 그림과 해석이 같은 상태를 참조한다.
  const [angle, setAngle] = useState(initial === 'reversed' ? 180 : 0)
  const orientation = angle % 360 === 0 ? 'upright' : 'reversed'
  return (
    <div className="card-detail">
      <div className="guide-preview">
        <img src={card.imagePath} alt={`${card.nameKo} 카드 그림`} style={{ transform: `rotate(${angle}deg)` }} />
        <div className="spread-options">
          <span role="status">{orientation === 'upright' ? '정위치' : '역위치'}</span>
          <button type="button" onClick={() => setAngle(current => current + 180)}>방향 전환</button>
        </div>
      </div>
      <CardDescription card={card} orientation={orientation} />
    </div>
  )
}
