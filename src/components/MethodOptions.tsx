import type { Method } from '../data/methods'
import MonthButtons from './MonthButtons'

type Props = {
  methods: Method[]
  selected: Method
  onSelect: (method: Method) => void
  month: number
  onMonth: (month: number) => void
}

export default function MethodOptions({ methods, selected, onSelect, month, onMonth }: Props) {
  if (methods.length === 1) return null
  const { spreadId, layout, roles } = selected
  const monthly = spreadId === '8'
  const triple = spreadId === '3'
  const annual = monthly || spreadId === '7'

  // 지원하는 방식 중 배치만 바꾸고 현재 해석 방식이나 종합 카드 선택은 유지한다.
  function changeLayout(next: Method['layout'], count = roles.length) {
    const match = methods.find(item => item.layout === next && item.roles.length === count
      && (!triple || item.label === selected.label))
    if (match) onSelect(match)
  }

  return (
    <>
      {(triple || monthly) && (
        <div className="method-options" role="group" aria-label="배치">
          <button aria-pressed={layout === (triple ? 'triple' : 'months')}
            onClick={() => changeLayout(triple ? 'triple' : 'months')}>{triple ? '가로형' : '원형'}</button>
          <button aria-pressed={layout === (triple ? 'triangle' : 'calendar')}
            onClick={() => changeLayout(triple ? 'triangle' : 'calendar')}>{triple ? '삼각형' : '달력형'}</button>
        </div>
      )}
      {annual ? (
        <>
          <label><input type="checkbox" checked={roles.length === 13}
            onChange={event => changeLayout(layout, event.target.checked ? 13 : 12)} /> 종합 카드 포함</label>
          {monthly && <MonthButtons month={month} onChange={onMonth} />}
        </>
      ) : (
        <div className="method-options" role="group" aria-label="세부 방식">
          {methods.filter(item => !triple || item.layout === layout).map(item => (
            <button key={item.label} aria-pressed={selected === item}
              onClick={() => onSelect(item)}>{item.label}</button>
          ))}
        </div>
      )}
    </>
  )
}
