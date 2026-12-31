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

  function step(options?: Method[]) {
    setGroup(options)
    if (options) setDraft(options.includes(base) ? base : options[0])
    dialog.current?.scrollTo(0, 0)
  }

  return (
    <dialog ref={dialog} className="picker" aria-labelledby="picker-title" onCancel={onClose}>
      <header>
        <h2 id="picker-title">{group ? '세부 방식 선택' : '스프레드 선택'}</h2>
        <button onClick={onClose}>닫기</button>
      </header>
      {!group ? (
        <div className="picker-grid">
          {groups.map(options => {
            const first = options[0]
            const counts = [...new Set(options.map(option => option.roles.length))]
            return (
              <button key={first.name} aria-pressed={options.includes(base)} onClick={() => step(options)}>
                <SpreadDiagram layout={first.layout} />
                <strong>{first.layout === 'months' ? '12개월 / 황도 12궁' : first.name}</strong>
                <span>{counts.join(' · ')}장</span>
              </button>
            )
          })}
        </div>
      ) : (
        <>
          <h3>{draft.name} · {draft.roles.length}장</h3>
          <div className="picker-grid">
            {group.map(item => (
              <button key={methodLabel(item)} aria-pressed={item === draft}
                onClick={() => setDraft(item)}>{methodLabel(item)}</button>
            ))}
          </div>
          {draft.spreadId === '8' && <MonthButtons month={month} onChange={setMonth} />}
          <p>{selected.roles.filter(Boolean).join(' → ') || '자유 해석'}</p>
          <footer>
            <button onClick={() => step()}>이전</button>
            <button onClick={onClose}>취소</button>
            <button className="confirm" onClick={() => onSelect(selected)}>선택 확정</button>
          </footer>
        </>
      )}
    </dialog>
  )
}
