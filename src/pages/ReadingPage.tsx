import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import RecordDialog from '../components/RecordDialog'
import { createId, saveRound, useRecords } from '../utils/records'
import CardBoard from '../components/CardBoard'
import SpreadPicker from '../components/SpreadPicker'
import { majorArcana } from '../data/majorArcana'
import { methodLabel, type Method } from '../data/methods'
import { useSettings } from '../utils/settings'
import { drawCards } from '../utils/drawCards'
import './reading.scss'

export default function ReadingPage({ initial }: { initial: Method }) {
  // 첫 진입과 사전의 새 회차 요청 때만 초기값을 읽는다. 설정 변경으로 진행 중인 배치를 바꾸지 않는다.
  const [method, setMethod] = useState(initial)
  const [choosing, setChoosing] = useState(false)
  // 같은 방식 재선택과 취소는 기존 회차를 유지한다. 시작 월도 방식 구분에 포함한다.
  const key = method.layout + method.label + (method.startMonth ?? '')
  return (
    <main className="reading">
      <Spread key={key} method={method} onChoose={() => setChoosing(true)} />
      {choosing && <SpreadPicker current={method} onClose={() => setChoosing(false)}
        onSelect={item => {
          setMethod(item)
          setChoosing(false)
        }} />}
    </main>
  )
}

function Spread({ method, onChoose }: { method: Method; onChoose: () => void }) {
  const { settings: { includeReversed, showPositions }, update, error } = useSettings()
  const navigate = useNavigate()
  const { records } = useRecords()
  const [saving, setSaving] = useState(false)
  // 설정 변경은 다음 회차에만 적용되므로 추첨 순간의 값과 시간을 카드와 함께 보관한다.
  const draw = () => ({
    roundId: createId(), drawnAt: Date.now(), method, includeReversed,
    cards: drawCards(majorArcana, method.roles.length, includeReversed),
  })
  // 초기화 함수로 전달해 토글이나 모달 열기로 다시 추첨되는 것을 막는다.
  const [round, setRound] = useState(draw)
  const { cards } = round
  const saved = records.find(item => item.roundId === round.roundId)
  const revealed = cards.every(card => card.isRevealed)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!notice) return
    // 연속 전환 시 마지막 변경부터 시간을 다시 센다.
    const timer = window.setTimeout(() => setNotice(''), 2400)
    return () => window.clearTimeout(timer)
  }, [notice, includeReversed])

  function reveal(id?: number) {
    // ID를 생략하면 남은 카드만 모두 공개한다. 0번 카드도 유효한 ID다.
    setRound(previous => ({ ...previous, cards: previous.cards.map(item =>
      !item.isRevealed && (id === undefined || item.card.id === id)
        ? { ...item, isRevealed: true } : item) }))
  }

  function redraw() {
    setRound(draw())
    setNotice('')
  }

  const detail = methodLabel(method).replace(method.name, '').trim().replace(/^· /, '')
    .replace('종합 포함 13장', '13장(종합)')
  return (
    <>
      <CardBoard key={round.roundId} method={method} cards={cards} reveal={reveal} showPositions={showPositions} />
      <div className="reading-tools" role="group" aria-label="추첨 조작">
        <button className="method" aria-haspopup="dialog" onClick={onChoose}>
          <strong>{method.name}</strong>
          <small>{detail}{method.spreadId === '8' && ' · ' + (method.startMonth ?? 1) + '월 시작'}</small>
        </button>
        <button role="switch" aria-checked={includeReversed} onClick={() => {
          update({ includeReversed: !includeReversed })
          setNotice('역위치 설정은 다음 추첨부터 적용됩니다.')
        }}>역위치 포함</button>
        <button disabled={revealed} onClick={() => reveal()}>전체 공개</button>
        <button className="confirm" onClick={redraw}>다시 뽑기</button>
        {saved ? <button onClick={() => navigate('/records/' + saved.id)}>기록 보기</button>
          : <button disabled={!revealed} onClick={() => setSaving(true)}>결과 저장</button>}
        <span role="status">{notice}</span>
      </div>
      {error && <p className="settings-error" role="alert">{error}</p>}
      {saving && <RecordDialog mode="결과 저장" onClose={() => setSaving(false)} onSubmit={note => {
        saveRound(round, note)
        setNotice('기록을 저장했습니다.')
      }} />}
    </>
  )
}
