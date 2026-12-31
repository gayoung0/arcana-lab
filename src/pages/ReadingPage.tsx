import { useState } from 'react'
import { Link } from 'react-router'
import CardBoard from '../components/CardBoard'
import SpreadPicker from '../components/SpreadPicker'
import CardDescription from '../components/CardDescription'
import { majorArcana } from '../data/majorArcana'
import { methodLabel, type Method } from '../data/methods'
import { drawCards } from '../utils/drawCards'
import './reading.scss'

type Request = { method: Method; round: number }

export default function ReadingPage({ request }: { request: Request }) {
  // 설정은 회차보다 바깥에 둬서 사전에서 새 추첨을 요청해도 유지한다.
  const [includeReversed, setIncludeReversed] = useState(true)
  return <ReadingSession key={request.round} initial={request.method}
    includeReversed={includeReversed} onToggle={() => setIncludeReversed(value => !value)} />
}

function ReadingSession({ initial, includeReversed, onToggle }: {
  initial: Method; includeReversed: boolean; onToggle: () => void
}) {
  const [method, setMethod] = useState(initial)
  const [choosing, setChoosing] = useState(false)

  return (
    <main className="reading">
      <div className="spread-options">
        <button aria-haspopup="dialog" onClick={() => setChoosing(true)}>{method.name} ▾</button>
        <button aria-pressed={includeReversed} onClick={onToggle}>
          역위치 포함 · {includeReversed ? '켜짐' : '꺼짐'}
        </button>
      </div>
      <small>역위치 설정은 다음 추첨부터 적용됩니다.</small>
      {choosing && <SpreadPicker current={method} onClose={() => setChoosing(false)}
        onSelect={item => {
          setMethod(item)
          setChoosing(false)
        }} />}
      <p>{methodLabel(method)}{!method.label.endsWith('장') && ' · ' + method.roles.length + '장'} {method.startMonth && '· ' + method.startMonth + '월 시작'}</p>
      {/* 확정한 방식이 달라져야 회차 전체를 교체한다. 모달 취소나 재선택은 기존 상태를 보존한다. */}
      <Spread key={method.layout + method.label + (method.startMonth ?? '')} method={method} includeReversed={includeReversed} />
    </main>
  )
}

function Spread({ method, includeReversed, showRoles = true }: { method: Method; includeReversed: boolean; showRoles?: boolean }) {
  const size = method.roles.length
  // 초기화 함수를 전달하면 카드를 공개해 다시 렌더링할 때 추첨을 반복하지 않는다.
  const [spread, setSpread] = useState(() => drawCards(majorArcana, size, includeReversed))
  const [round, setRound] = useState(0)
  // 펼친 설명의 ID만 따로 저장해 의미 보기 조작이 추첨 결과를 바꾸지 않게 한다.
  const [openIds, setOpenIds] = useState<number[]>([])

  function toggleMeaning(id: number) {
    setOpenIds(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id])
  }

  function redraw() {
    // 같은 카드가 다시 나와도 이전 설명이 자동으로 열리지 않도록 함께 초기화한다.
    // 같은 카드가 다시 뽑혀도 터치 정보창과 진행 중인 전환을 초기화한다.
    setRound(value => value + 1)
    setOpenIds([])
    setSpread(drawCards(majorArcana, size, includeReversed))
  }

  function revealCard(id: number) {
    // 연속으로 클릭해도 앞선 공개 결과가 유지되도록 React가 전달하는 최신 상태를 사용한다.
    // map은 순서를 유지하고, 선택한 카드만 복사해 공개 여부를 바꾼다. 방향은 그대로 둔다.
    setSpread(current => current.map(item =>
      item.card.id === id && !item.isRevealed
        ? { ...item, isRevealed: true }
        : item
    ))
  }

  return (
    <>
      <p>원하는 순서로 카드를 클릭해 공개하세요.</p>
      <CardBoard key={round} layout={method.layout} cards={spread} reveal={revealCard} />
      <button type="button" className="redraw" onClick={redraw}>다시 뽑기</button>
      {/* 겹친 카드도 번호로 직접 공개할 수 있다. 설명은 배치 영역 밖에서만 펼친다. */}
      <ol className="positions" aria-label="위치별 카드">
        {spread.map(({ card, orientation, isRevealed }, i) => {
          const open = openIds.includes(card.id)
          return (
            <li key={card.id}>
              <div className="position-row">
                <span>{i + 1}번 {showRoles && method.roles[i]}</span>
                {isRevealed ? (
                  <>
                    <strong>{card.id} · {card.nameKo} · {orientation === 'upright' ? '정위치' : '역위치'}</strong>
                    <button aria-label={card.nameKo + (open ? ' 의미 숨기기' : ' 의미 보기')}
                      aria-expanded={open} aria-controls={`meaning-${card.id}`}
                      onClick={() => toggleMeaning(card.id)}>
                      {open ? '의미 숨기기' : '의미 보기'}
                    </button>
                  </>
                ) : <button onClick={() => revealCard(card.id)}>{i + 1}번 공개</button>}
              </div>
              {isRevealed && (
                <div id={`meaning-${card.id}`} hidden={!open}>
                  {open && <CardDescription card={card} orientation={orientation} summary>
                    <Link to={`/guide/cards/${card.id}${orientation === 'reversed' ? '?orientation=reversed' : ''}`}>
                      카드 사전에서 자세히 보기
                    </Link>
                  </CardDescription>}
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </>
  )
}
