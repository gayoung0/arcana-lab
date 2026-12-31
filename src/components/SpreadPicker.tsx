import MonthButtons from './MonthButtons'
import { useLayoutEffect, useRef, useState } from 'react'
import { groups, methodLabel, startingAt, type Method } from '../data/methods'
import SpreadDiagram from './SpreadDiagram'

type Props = { current: Method; onSelect: (method: Method) => void; onClose: () => void }

export default function SpreadPicker({ current, onSelect, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [group, setGroup] = useState<Method[]>()
  // 시작 월은 기본 방식과 따로 선택한다. 다시 열 때 원본 목록의 같은 버튼을 찾는다.
  const base = groups.flat().find(item => item.layout === current.layout && item.label === current.label)!
  const [draft, setDraft] = useState(base)
  const [month, setMonth] = useState(current.startMonth ?? 1)
  const selected = startingAt(draft, month)

  // 브라우저가 모달 밖의 입력과 Tab 이동을 막고 Escape 취소를 처리한다.
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  const triple = draft.spreadId === '3'
  // 가로형과 삼각형은 같은 해석 방식을 공유하므로 배치만 바꾸면 선택한 해석을 유지한다.
  function changeTriple(layout: 'triple' | 'triangle') {
    const option = group?.find(item => item.layout === layout && item.label === draft.label)
    if (option) setDraft(option)
  }

  const annual = draft.spreadId === '8' || draft.spreadId === '7'
  const summary = draft.roles.length === 13
  const [calendar, setCalendar] = useState(current.layout === 'calendar')
  // 종류·배치·종합 여부를 기존 여섯 방식 중 하나로 연결한다. 확정 전에는 초안만 바뀐다.
  function annualChoice(layout: Method['layout'], extra = summary) {
    const option = group?.find(item => item.layout === layout && item.roles.length === (extra ? 13 : 12))
    if (option) setDraft(option)
  }

  function step(options?: Method[]) {
    // 단일 방식은 목록에서 선택 후 같은 화면의 확정 버튼만 활성화한다.
    setGroup(options)
    setCalendar(base.layout === 'calendar')
    if (options) setDraft(options.includes(base) ? base : options[0])
    if (options?.length !== 1) {
      dialog.current?.querySelector('h2')?.focus()
      dialog.current?.scrollTo(0, 0)
    }
  }

  return (
    <dialog ref={dialog} className="picker" aria-labelledby="picker-title" onCancel={onClose}>
      <header>
        <h2 tabIndex={-1} id="picker-title">{group && group.length > 1 ? '세부 방식 선택' : '스프레드 선택'}</h2>
        <button onClick={onClose}>닫기</button>
      </header>
      {!group || group.length === 1 ? (
        <div className="picker-grid">
          {groups.map(options => {
            const first = options[0]
            const counts = [...new Set(options.map(option => option.roles.length))]
            return (
              <button key={first.name} aria-pressed={options.includes(group ? draft : base)} onClick={() => step(options)}>
                <SpreadDiagram layout={first.layout} count={first.roles.length} />
                <strong>{first.layout === 'months' ? '12개월 / 황도 12궁' : first.name}</strong>
                <span>{counts.join(' · ')}장</span>
              </button>
            )
          })}
        </div>
      ) : (
        <>
          <h3>{draft.name} · {draft.roles.length}장</h3>
          <SpreadDiagram layout={draft.layout} count={draft.roles.length} />
          {triple && <div className="layout-choice" role="group" aria-label="배치">
            <button aria-pressed={draft.layout === 'triple'} onClick={() => changeTriple('triple')}>가로형</button>
            <button aria-pressed={draft.layout === 'triangle'} onClick={() => changeTriple('triangle')}>삼각형</button>
          </div>}
          {annual ? (
            <div className="annual">
              <div role="group" aria-label="종류">
                <button aria-pressed={draft.spreadId === '8'}
                  onClick={() => annualChoice(calendar ? 'calendar' : 'months')}>12개월</button>
                <button aria-pressed={draft.spreadId === '7'} onClick={() => annualChoice('zodiac')}>황도 12궁</button>
              </div>
              {draft.spreadId === '8' && <div role="group" aria-label="배치">
                <button aria-pressed={!calendar} onClick={() => { setCalendar(false); annualChoice('months') }}>원형</button>
                <button aria-pressed={calendar} onClick={() => { setCalendar(true); annualChoice('calendar') }}>달력형</button>
              </div>}
              <label><input type="checkbox" checked={summary}
                onChange={event => annualChoice(draft.layout, event.target.checked)} /> 종합 카드 포함</label>
              {draft.spreadId === '8' && <MonthButtons month={month} onChange={setMonth} />}
            </div>
          ) : (
            <div className="picker-grid">
              {group.filter(item => !triple || item.layout === draft.layout).map(item => (
                <button key={methodLabel(item)} aria-pressed={item === draft}
                  onClick={() => setDraft(item)}>{item.label}</button>
              ))}
            </div>
          )}
        </>
      )}
      <footer>
        {group && group.length > 1 && <button onClick={() => step()}>이전</button>}
        <button onClick={onClose}>취소</button>
        {group && <button className="confirm" onClick={() => onSelect(selected)}>선택 확정</button>}
      </footer>
    </dialog>
  )
}
