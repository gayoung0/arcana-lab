import { Activity, useLayoutEffect, useState } from 'react'
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useMatch } from 'react-router'
import type { Method } from './data/methods'
import { SettingsContext, useSettingsState } from './utils/settings'
import SettingsPage from './pages/SettingsPage'
import { RecordListPage, RecordDetailPage } from './pages/RecordPages'
import HomePage from './pages/HomePage'
import ReadingPage from './pages/ReadingPage'
import CardListPage from './pages/CardListPage'
import CardDetailPage from './pages/CardDetailPage'
import { SpreadListPage, SpreadDetailPage, TipsPage, TipDetailPage } from './pages/LearningPages'
import './pages/guide.scss'

export default function App() {
  // 브라우저의 주소와 방문 기록을 연결해 링크와 뒤로 가기가 같은 경로 규칙을 따른다.
  const preferences = useSettingsState()
  return (
    <SettingsContext value={preferences}>
      <div data-motion={preferences.settings.animations ? 'on' : 'off'}>
        {/* # 뒤의 경로는 서버로 보내지 않아 Pages에서 상세 화면을 새로고침해도 앱이 열린다. */}
        <HashRouter><Pages defaultMethod={preferences.settings.method} /></HashRouter>
      </div>
    </SettingsContext>
  )
}

function Pages({ defaultMethod }: { defaultMethod: Method }) {
  const reading = !!useMatch('/reading')
  const guide = useMatch('/guide/*')
  const { pathname } = useLocation()

  // 긴 목록 아래에서 상세 페이지로 이동해도 카드 이름과 그림부터 보이게 한다.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // 사전의 명시적인 사용 요청만 회차 번호를 올린다. 뒤로 가기나 일반 메뉴 이동은 추첨하지 않는다.
  const [request, setRequest] = useState<{ method?: Method; round: number }>({ round: 0 })
  function startReading(method: Method) {
    setRequest(previous => ({ method, round: previous.round + 1 }))
  }

  // 첫 뽑기 방문 전에는 추첨하지 않고, 이후에는 Activity로 회차를 보존한다.
  const [visited, setVisited] = useState(false)
  if (reading && !visited) setVisited(true)

  return (
    <>
      <header className="site-header">
        <nav className="main-nav" aria-label="주 메뉴">
          <Link className="brand" to="/" lang="en">Arcana Lab</Link>
          <NavLink to="/reading">타로 뽑기</NavLink>
          <NavLink to="/guide">타로 사전</NavLink>
          <NavLink to="/records">기록</NavLink>
          <NavLink to="/settings">설정</NavLink>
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
          <ReadingPage key={request.round} initial={request.method ?? defaultMethod} />
        </Activity>
      )}
      {/* replace로 중간 주소를 방문 기록에서 빼서 뒤로 가기 시 재이동을 막는다. */}
      {!reading && (
        <Routes>
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/records" element={<RecordListPage />} />
          <Route path="/records/:id" element={<RecordDetailPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/guide" element={<Navigate to="/guide/cards" replace />} />
          <Route path="/guide/cards" element={<CardListPage />} />
          <Route path="/guide/cards/:id" element={<CardDetailPage />} />
          <Route path="/guide/spreads" element={<SpreadListPage />} />
          <Route path="/guide/spreads/:id" element={<SpreadDetailPage onStart={startReading} />} />
          <Route path="/guide/tips" element={<TipsPage />} />
          <Route path="/guide/tips/:id" element={<TipDetailPage />} />
          <Route path="*" element={<Navigate to="/guide/cards" replace />} />
        </Routes>
      )}
    </>
  )
}
