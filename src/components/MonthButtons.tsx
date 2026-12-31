export default function MonthButtons({ month, onChange }: { month: number; onChange: (value: number) => void }) {
  return (
    <fieldset className="spread-options months">
      <legend>시작 월</legend>
      {Array.from({ length: 12 }, (_, i) => (
        <button key={i} aria-pressed={month === i + 1} onClick={() => onChange(i + 1)}>{i + 1}월</button>
      ))}
    </fieldset>
  )
}
