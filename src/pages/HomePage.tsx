import { Link } from 'react-router'
import './home.scss'

export default function HomePage() {
  return (
    <main className="home">
      {/* 장식은 읽기 순서에서 제외하고, 헤더와 같은 경로로 이동해 기존 추첨 상태를 유지한다. */}
      <img src={import.meta.env.BASE_URL + 'images/arcana.svg'} alt="" />
      <h1 lang="en">Arcana Lab</h1>
      <div className="home-actions">
        <Link to="/reading">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 18l-3-13 10-2 .5 2" />
            <rect x="9" y="6" width="12" height="16" rx="2" />
            <path d="m15 10 2.5 4-2.5 4-2.5-4z" />
          </svg>
          타로 뽑기
        </Link>
        <Link to="/guide">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />
          </svg>
          타로 사전
        </Link>
      </div>
    </main>
  )
}
