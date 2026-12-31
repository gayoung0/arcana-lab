import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import GuideContent from '../components/GuideContent'
import MethodDiagram from '../components/MethodDiagram'
import MethodOptions from '../components/MethodOptions'
import { spreads, tips } from '../data/learning'
import { groups, startingAt, type Method } from '../data/methods'
import './learning.scss'

// 추첨 모달에서는 한 그룹인 황도와 12개월도 사전의 고유 번호로 구분한다.
const methods = groups.flat()
type Spread = typeof spreads[number]

export function SpreadListPage() {
  return (
    <main className="guide learning spread-catalog">
      <h1>스프레드 사전</h1>
      <ul className="spread-list">
        {spreads.map(spread => {
          const preview = methods.find(item => item.spreadId === spread.id)
          return (
            <li key={spread.id}>
              <Link to={spread.id}>
                {preview && <MethodDiagram method={preview} />}
                <strong>{spread.name}</strong>
                <span>{spread.count}</span>
                <p>{spread.purpose}</p>
              </Link>
            </li>
          )
        })}
      </ul>
    </main>
  )
}

function GuideNav({ index, topic = false }: { index: number; topic?: boolean }) {
  const items = topic ? tips : spreads
  const path = topic ? '/guide/tips' : '/guide/spreads'
  const name = topic ? '주제' : '스프레드'
  const previous = items[index - 1]
  const next = items[index + 1]
  return (
    <nav className="card-nav" aria-label={name + ' 탐색'}>
      {previous ? <Link to={path + '/' + previous.id}>← 이전 {name}</Link> : <button disabled>← 이전 {name}</button>}
      <Link to={path}>{topic ? '해석 팁 목차' : '스프레드 목록'}</Link>
      {next ? <Link to={path + '/' + next.id}>다음 {name} →</Link> : <button disabled>다음 {name} →</button>}
    </nav>
  )
}

type StartProps = { onStart: (item: Method) => void }

export function SpreadDetailPage({ onStart }: StartProps) {
  const { id } = useParams()
  const index = spreads.findIndex(item => item.id === id)
  return (
    <main className="guide card-reader learning spread-reader">
      {index < 0 ? (
        <><Link to="/guide/spreads">← 스프레드 목록</Link><h1>스프레드를 찾을 수 없습니다.</h1></>
      ) : (
        <>
          <GuideNav index={index} />
          {/* 다른 사전 항목으로 이동할 때만 선택 방식과 읽던 쪽을 초기화한다. */}
          <SpreadBook key={id} spread={spreads[index]} onStart={onStart} />
        </>
      )}
    </main>
  )
}

function SpreadBook({ spread, onStart }: StartProps & { spread: Spread }) {
  const navigate = useNavigate()
  const options = methods.filter(item => item.spreadId === spread.id)
  const [selected, setSelected] = useState(options[0])
  const [month, setMonth] = useState(1)
  const [study, setStudy] = useState(false)
  const [active, setActive] = useState<number>()
  // 원본 방식에 시작 월을 한 번만 적용한다. 도식·위치 목록·추첨이 같은 결과를 참조한다.
  const method = startingAt(selected, month)
  const short = spread.id === '1' || spread.id === '9'
  // 짧은 항목은 기본 예시만 접어 두고 활용 방법과 출처를 한 페이지에서 읽는다.
  const exampleEnd = spread.blocks.findIndex(block => 'heading' in block && block.heading === '활용 방법')
  const free = method.roles.every(role => !role)

  return (
    <div className="card-detail">
      <header className="spread-title">
        <h1>{spread.name} <span lang="en">{spread.english}</span></h1>
        <p className="spread-meta">{method.roles.length}장 · {spread.difficulty}</p>
      </header>
      <div className="spread-pane">
        <div className="guide-preview spread-preview">
          <MethodDiagram method={method} active={active} onHighlight={study ? undefined : setActive} />
          <MethodOptions methods={options} selected={selected} onSelect={setSelected}
            month={month} onMonth={setMonth} />
          <button className="use-spread" onClick={() => {
            onStart(method)
            navigate('/reading')
          }}>이 스프레드 사용하기</button>
        </div>
      </div>
      <article className="spread-text">
        <div className="book-controls">
          <h2 aria-live="polite">{study ? '배치와 해석 예시' : '기본 정보와 위치별 의미'}</h2>
          {!short && <>
            <button aria-label="이전 페이지" disabled={!study} onClick={() => setStudy(false)}>‹</button>
            <span>{study ? 2 : 1} / 2</span>
            <button aria-label="다음 페이지" disabled={study} onClick={() => setStudy(true)}>›</button>
          </>}
        </div>
        <div className={study ? 'book-page' : 'book-page meaning'} key={study ? 'study' : 'overview'}>
          {!study && <>
            <p>{spread.feature}</p>
            <p><strong>활용 목적</strong> {spread.purpose}</p>
            {free ? <p>자유 해석</p> : (
              <ol className="role-list">
                {method.roles.map((role, i) => (
                  <li key={i} className={active === i ? 'highlight' : undefined}
                    onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(undefined)}>
                    <span>{i + 1}</span>{role}
                  </li>
                ))}
              </ol>
            )}
          </>}
          {/* 월·계절과 변형별 표는 고정된 원문 예시다. 선택한 방식의 위치와 섞지 않는다. */}
          {(study || short) && <div className="guide-prose">
            {short ? (
              <>
                <details>
                  <summary>기본 배치 예시</summary>
                  <GuideContent blocks={spread.blocks.slice(0, exampleEnd)} />
                </details>
                <GuideContent blocks={spread.blocks.slice(exampleEnd)} />
              </>
            ) : (
              <>
                <p>도식의 숫자는 카드를 놓는 순서입니다. 카드의 정·역위치와 배치 방향은 별개입니다.</p>
                <GuideContent blocks={spread.blocks} />
              </>
            )}
          </div>}
        </div>
      </article>
    </div>
  )
}

// 목차 순서가 바뀌어도 주제에 맞는 그림을 유지하도록 상세 주소의 ID를 사용한다.
const tipIcons: Record<string, string> = {
  basics: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  spreads: 'M9 3h6v10H9z M2 11h4v9H2z M18 11h4v9h-4z M12 16v5 M10 18.5h4',
  orientation: 'M3 10a9 9 0 0 1 15-4l2 2m0-5v5h-5 M21 14a9 9 0 0 1-15 4l-2-2m0 5v-5h5',
  connections: 'M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M2 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M16 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M10.5 7.6l-4 7.8 M13.5 7.6l4 7.8 M8 18h8',
  symbols: 'M10 3Q10 12 2 12q8 0 8 9 0-9 8-9-8 0-8-9Z M19 2v6 M16 5h6 M19 16v4 M17 18h4',
  questions: 'M5 3h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-9l-5 3v-3a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z M9.5 8.5a2.5 2.5 0 1 1 4 2Q12 11.5 12 13 M12 16h.01',
  practice: 'M20 3H7a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h13V3Z M4 18q0-3 3-3h13 M11 3v8l2.5-2 2.5 2V3',
  cautions: 'M12 2q4 3 9 4v5q0 7-9 11-9-4-9-11V6q5-1 9-4Z M12 7v6 M12 16h.01',
}

export function TipsPage() {
  return (
    <main className="guide learning tip-catalog">
      <h1>해석 팁</h1>
      <nav aria-label="해석 팁 목차">
        <ol>
          {tips.map(({ id, title }) => (
            <li key={id}>
              <Link to={id}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={tipIcons[id]} /></svg>
                {title}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </main>
  )
}

export function TipDetailPage() {
  const { id } = useParams()
  const index = tips.findIndex(topic => topic.id === id)
  const topic = tips[index]
  return (
    <main className="guide learning tip-reader">
      {topic ? (
        <>
          <GuideNav index={index} topic />
          <article className="guide-prose">
            <h1>{topic.title}</h1>
            <GuideContent blocks={topic.blocks} />
          </article>
          <GuideNav index={index} topic />
        </>
      ) : <><Link to="/guide/tips">← 해석 팁 목차</Link><h1>해석 팁을 찾을 수 없습니다.</h1></>}
    </main>
  )
}
