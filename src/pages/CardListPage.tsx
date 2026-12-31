import { Link } from 'react-router'
import { majorArcana } from '../data/majorArcana'

export default function CardListPage() {
  return (
    <main className="guide card-catalog">
      <h1>카드 사전</h1>
      {/* 원본 덱이 번호순이므로 추첨이나 배열 변경 없이 그대로 표시한다. */}
      <ol className="card-grid" start={0}>
        {majorArcana.map(card => (
          <li key={card.id}>
            <Link to={`/guide/cards/${card.id}`}>
              <img src={card.imagePath} alt="" />
              <strong><small>{card.id}번</small> {card.nameKo}</strong>
              <span lang="en">{card.nameEn}</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  )
}
