import { Activity, useLayoutEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useMatch } from 'react-router'
import ReadingPage from './pages/ReadingPage'
import CardListPage from './pages/CardListPage'
import CardDetailPage from './pages/CardDetailPage'
import { SpreadListPage, SpreadDetailPage, TipsPage, TipDetailPage } from './pages/LearningPages'
import './pages/guide.scss'

export default function App() {
  // 브라우저의 주소와 방문 기록을 연결해 링크와 뒤로 가기가 같은 경로 규칙을 따른다.
  return <BrowserRouter><Pages /></BrowserRouter>
}

function Pages() {
  const reading = !!useMatch('/reading')
  const guide = useMatch('/guide/*')
  const { pathname } = useLocation()

  // 긴 목록 아래에서 상세 페이지로 이동해도 카드 이름과 그림부터 보이게 한다.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // 사전으로 바로 접속한 경우에는 첫 뽑기 방문까지 추첨하지 않는다.
  // 방문 후에는 Activity가 숨겨진 뽑기 화면의 React 상태를 새로고침 전까지 보존한다.
  const [visited, setVisited] = useState(false)
  if (reading && !visited) setVisited(true)

  return (
    <>
      <header className="site-header">
        <nav aria-label="주 메뉴">
          <Link className="brand" to="/" lang="en">Arcana Lab</Link>
          <NavLink to="/reading">타로 뽑기</NavLink>
          <NavLink to="/guide">타로 사전</NavLink>
        </nav>
        {guide && (
          <nav aria-label="타로 사전">
            <NavLink to="/guide/cards">카드 사전</NavLink>
            <NavLink to="/guide/spreads">스프레드 사전</NavLink>
            <NavLink to="/guide/tips">해석 팁</NavLink>
          </nav>
        )}
      </header>
      {visited && (
        <Activity mode={reading ? 'visible' : 'hidden'}>
          <ReadingPage />
        </Activity>
      )}
      {/* replace로 중간 주소를 방문 기록에서 빼서 뒤로 가기 시 재이동을 막는다. */}
      {!reading && (
        <Routes>
          <Route path="/" element={<Navigate to="/reading" replace />} />
          <Route path="/guide" element={<Navigate to="/guide/cards" replace />} />
          <Route path="/guide/cards" element={<CardListPage />} />
          <Route path="/guide/cards/:id" element={<CardDetailPage />} />
          <Route path="/guide/spreads" element={<SpreadListPage />} />
          <Route path="/guide/spreads/:id" element={<SpreadDetailPage />} />
          <Route path="/guide/tips" element={<TipsPage />} />
          <Route path="/guide/tips/:id" element={<TipDetailPage />} />
          <Route path="*" element={<Navigate to="/guide/cards" replace />} />
        </Routes>
      )}
    </>
  )
}
