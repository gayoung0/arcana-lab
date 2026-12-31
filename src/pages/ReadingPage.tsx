import { useEffect, useState } from 'react'
import CardBoard from '../components/CardBoard'
import SpreadPicker from '../components/SpreadPicker'
import { majorArcana } from '../data/majorArcana'
import { methodLabel, type Method } from '../data/methods'
import { drawCards } from '../utils/drawCards'
import './reading.scss'

type Request = { method: Method; round: number }

export default function ReadingPage({ request }: { request: Request }) {
  // 사전에서 새 회차를 요청해도 다음 추첨에 적용할 설정은 유지한다.
  const [includeReversed, setIncludeReversed] = useState(true)
  return <ReadingSession key={request.round} initial={request.method}
    includeReversed={includeReversed} onToggle={() => setIncludeReversed(value => !value)} />
}

function ReadingSession({ initial, includeReversed, onToggle }: {
  initial: Method; includeReversed: boolean; onToggle: () => void
}) {
  const [method, setMethod] = useState(initial)
  const [choosing, setChoosing] = useState(false)
  // 같은 방식 재선택과 취소는 기존 회차를 유지한다. 시작 월도 방식 구분에 포함한다.
  const key = method.layout + method.label + (method.startMonth ?? '')
  return (
    <main className="reading">
      <Spread key={key} method={method} includeReversed={includeReversed}
        onToggle={onToggle} onChoose={() => setChoosing(true)} />
      {choosing && <SpreadPicker current={method} onClose={() => setChoosing(false)}
        onSelect={item => {
          setMethod(item)
          setChoosing(false)
        }} />}
    </main>
  )
}

function Spread({ method, includeReversed, onToggle, onChoose }: {
  method: Method; includeReversed: boolean; onToggle: () => void; onChoose: () => void
}) {
  const draw = () => drawCards(majorArcana, method.roles.length, includeReversed)
  // 초기화 함수로 전달해 토글이나 모달 열기로 다시 추첨되는 것을 막는다.
  const [cards, setCards] = useState(draw)
  const [round, setRound] = useState(0)
  const [notice, setNotice] = useState(false)

  useEffect(() => {
    if (!notice) return
    // 연속 전환 시 마지막 변경부터 시간을 다시 센다.
    const timer = window.setTimeout(() => setNotice(false), 2400)
    return () => window.clearTimeout(timer)
  }, [notice, includeReversed])

  function reveal(id?: number) {
    // ID를 생략하면 남은 카드만 모두 공개한다. 0번 카드도 유효한 ID다.
    setCards(previous => previous.map(item =>
      !item.isRevealed && (id === undefined || item.card.id === id)
        ? { ...item, isRevealed: true } : item))
  }

  function redraw() {
    setCards(draw())
    setRound(value => value + 1)
    setNotice(false)
  }

  const detail = methodLabel(method).replace(method.name, '').trim().replace(/^· /, '')
    .replace('종합 포함 13장', '13장(종합)')
  return (
    <>
      <CardBoard key={round} method={method} cards={cards} reveal={reveal} />
      <div className="reading-tools" role="group" aria-label="추첨 조작">
        <button className="method" aria-haspopup="dialog" onClick={onChoose}>
          <strong>{method.name}</strong>
          <small>{detail}{method.spreadId === '8' && ' · ' + (method.startMonth ?? 1) + '월 시작'}</small>
        </button>
        <button role="switch" aria-checked={includeReversed} onClick={() => {
          onToggle()
          setNotice(true)
        }}>역위치 포함</button>
        <button disabled={cards.every(card => card.isRevealed)} onClick={() => reveal()}>전체 공개</button>
        <button className="confirm" onClick={redraw}>다시 뽑기</button>
        <span role="status">{notice && '역위치 설정은 다음 추첨부터 적용됩니다.'}</span>
      </div>
    </>
  )
}
