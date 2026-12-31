import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import CardBoard from '../components/CardBoard'
import RecordDialog from '../components/RecordDialog'
import { methodLabel } from '../data/methods'
import { changeRecord, restoreCards, useRecords, type ReadingRecord } from '../utils/records'
import './records.scss'

function DrawDate({ value }: { value: number }) {
  const date = new Date(value)
  return <time dateTime={date.toISOString()}>{date.toLocaleString('ko-KR')}</time>
}

export function RecordListPage() {
  const { records, error } = useRecords()
  return (
    <main className="records">
      <h1>나의 리딩 기록</h1>
      <p>기록은 이 브라우저에만 저장되며 브라우저 데이터를 지우면 사라질 수 있습니다.</p>
      {error ? <p role="alert">{error}</p> : !records.length ? (
        <section className="paper empty"><h2>아직 저장한 기록이 없습니다.</h2><Link to="/reading">타로 뽑기</Link></section>
      ) : records.map(record => (
        <Link className="paper entry" key={record.id} to={'/records/' + record.id}>
          <div>
            <DrawDate value={record.drawnAt} />
            <h2>{record.title || record.method.name}</h2>
            {record.method.name} · {record.cards.length}장
          </div>
          <div className="preview">
            {restoreCards(record).slice(0, 3).map(({ card, orientation }) =>
              <img key={card.id} src={card.imagePath} alt={card.nameKo} data-orientation={orientation} />)}
          </div>
        </Link>
      ))}
    </main>
  )
}

export function RecordDetailPage() {
  const { id } = useParams()
  const { records, error } = useRecords()
  const record = records.find(item => item.id === id)
  return (
    <main className="records">
      <Link to="/records">← 기록 목록</Link>
      {record ? <Entry key={record.id} record={record} /> : <p role="alert">{error || '기록을 찾을 수 없습니다.'}</p>}
    </main>
  )
}

function Entry({ record }: { record: ReadingRecord }) {
  const [mode, setMode] = useState<'edit' | 'delete'>()
  const navigate = useNavigate()
  const { method } = record
  const cards = restoreCards(record)
  const close = () => setMode(undefined)
  return (
    <article>
      <h1>{record.title || method.name}</h1>
      <DrawDate value={record.drawnAt} />
      <p>{method.name} · {methodLabel(method)}
        {method.spreadId === '8' && ' · ' + (method.startMonth ?? 1) + '월 시작'}
        {' · '}{record.includeReversed ? '역위치 허용' : '정위치만'}</p>
      <CardBoard method={method} cards={cards} />
      <section className="paper">
        <h2>나의 해석 및 메모</h2>
        <p className="memo">{record.memo.trim() ? record.memo : '작성한 메모가 없습니다.'}</p>
        <button onClick={() => setMode('edit')}>수정</button>
        <button onClick={() => setMode('delete')}>삭제</button>
      </section>
      <details className="paper">
        <summary>카드 방향과 위치별 의미</summary>
        <ol>{cards.map(({ card, orientation }, i) => (
          <li key={card.id}><strong>{card.nameKo} · {orientation === 'upright' ? '정위치' : '역위치'}</strong>
            <div>{method.roles[i] || '자유 해석'}</div></li>
        ))}</ol>
      </details>
      {mode === 'edit' && <RecordDialog mode="기록 수정" note={record} onClose={close}
        onSubmit={note => changeRecord(record.id, note)} />}
      {mode === 'delete' && <RecordDialog mode="기록 삭제" onClose={close} onSubmit={() => {
        changeRecord(record.id, null)
        navigate('/records', { replace: true })
      }} />}
    </article>
  )
}
