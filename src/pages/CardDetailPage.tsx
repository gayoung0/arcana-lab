import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import CardDescription from '../components/CardDescription'
import { majorArcana } from '../data/majorArcana'
import type { CardData, Orientation } from '../types/tarot'

export default function CardDetailPage() {
  // URL 매개변수는 문자열이다. 번호 전체를 비교해 '1abc' 같은 값이 1번으로 해석되지 않게 한다.
  const { id } = useParams()
  const [params] = useSearchParams()
  const card = majorArcana.find(item => String(item.id) === id)
  const initial = params.get('orientation') === 'reversed' ? 'reversed' : 'upright'

  return (
    <main className="guide">
      <Link to="/guide/cards">← 카드 목록으로</Link>
      {/* 카드나 진입 방향이 달라지면 이전 카드에서 직접 선택한 방향을 초기화한다. */}
      {card ? <Detail key={`${id}-${initial}`} card={card} initial={initial} /> : <h1>카드를 찾을 수 없습니다.</h1>}
    </main>
  )
}

function Detail({ card, initial }: { card: CardData; initial: Orientation }) {
  // 역위치 링크는 반 바퀴부터 시작한다. 각도를 누적해야 정위치로 돌아갈 때도 같은 쪽으로 돈다.
  const [angle, setAngle] = useState(initial === 'reversed' ? 180 : 0)
  // 그림과 설명이 어긋나지 않도록 방향은 별도로 저장하지 않고 누적 각도에서 구한다.
  const orientation = angle % 360 === 0 ? 'upright' : 'reversed'
  return (
    <div className="card-detail">
      <div className="guide-preview">
        {/* 뽑기용 data-orientation 대신 사전 이미지에만 누적 각도를 적용한다. */}
        <img src={card.imagePath} alt={`${card.nameKo} 카드 그림`} style={{ transform: `rotate(${angle}deg)` }} />
        <div className="spread-options">
          <span role="status">{orientation === 'upright' ? '정위치' : '역위치'}</span>
          <button type="button" onClick={() => setAngle(current => current + 180)}>
            방향 전환
          </button>
        </div>
      </div>
      <CardDescription card={card} orientation={orientation} />
    </div>
  )
}
