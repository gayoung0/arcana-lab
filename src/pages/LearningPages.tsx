import { Link, useParams } from 'react-router'
import GuideContent from '../components/GuideContent'
import SpreadDiagram from '../components/SpreadDiagram'
import { spreads, tips } from '../data/learning'
import './learning.scss'

export function SpreadListPage() {
  return (
    <main className="guide learning">
      <h1>스프레드 사전</h1>
      <ul className="spread-list">
        {spreads.map(spread => {
          // 각 항목의 첫 배치를 미리보기로 공유해 상세 도식과 번호가 어긋나지 않게 한다.
          const preview = spread.blocks.find(block => 'diagram' in block)
          return (
            <li key={spread.id}>
              <Link to={spread.id}>
                {preview && <SpreadDiagram layout={preview.diagram} />}
                <strong>{spread.name}</strong>
                <span lang="en">{spread.english}</span>
                <span>{spread.count} · {spread.difficulty}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </main>
  )
}

export function SpreadDetailPage() {
  const { id } = useParams()
  const spread = spreads.find(item => item.id === id)
  return (
    <main className="guide learning">
      <Link to="/guide/spreads">← 스프레드 목록</Link>
      {spread ? (
        <>
          <h1>{spread.name} <small lang="en">({spread.english})</small></h1>
          <p>카드 수: {spread.count} · 난이도: {spread.difficulty}</p>
          <p>특징: {spread.feature}</p>
          <p>활용 목적: {spread.purpose}</p>
          <p>도식의 숫자는 카드를 놓는 순서입니다. 카드의 정·역위치와 배치 방향은 별개입니다.</p>
          <GuideContent blocks={spread.blocks} />
        </>
      ) : <h1>스프레드를 찾을 수 없습니다.</h1>}
    </main>
  )
}

export function TipsPage() {
  return (
    <main className="guide learning">
      <h1>해석 팁</h1>
      <nav aria-label="해석 팁 목차">
        <ol>
          {tips.map(({ id, title }) => (
            <li key={id}><Link to={id}>{title}</Link></li>
          ))}
        </ol>
      </nav>
    </main>
  )
}

export function TipDetailPage() {
  const { id } = useParams()
  // 목차와 같은 배열에서 이웃을 찾아 첫 항목과 마지막 항목에는 가능한 방향만 표시한다.
  const index = tips.findIndex(topic => topic.id === id)
  const topic = tips[index]
  const previous = tips[index - 1]
  const next = tips[index + 1]

  return (
    <main className="guide learning">
      <Link to="/guide/tips">← 해석 팁 목차</Link>
      {topic ? (
        <>
          <h1>{topic.title}</h1>
          <article className={id === 'cautions' ? 'caution' : undefined}>
            <GuideContent blocks={topic.blocks} />
          </article>
          <nav className="topic-links" aria-label="주제 이동">
            {previous && <Link to={`/guide/tips/${previous.id}`}>← 이전 · {previous.title}</Link>}
            <Link to="/guide/tips">목차</Link>
            {next && <Link to={`/guide/tips/${next.id}`}>다음 · {next.title} →</Link>}
          </nav>
        </>
      ) : <h1>해석 팁을 찾을 수 없습니다.</h1>}
    </main>
  )
}
