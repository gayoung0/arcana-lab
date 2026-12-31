import { layouts, type Layout } from '../data/layouts'

export default function SpreadDiagram({ layout, count }: { layout: Layout; count?: number }) {
  const points = layouts[layout].slice(0, count)
  const crossed = ['overlap', 'celtic', 'waite'].includes(layout)
  // 가장 바깥 카드까지 포함한 좌표 범위를 사용해 좁은 화면에서도 도식 전체를 함께 축소한다.
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const left = Math.min(...xs) - 30
  const top = Math.min(...ys) - 30
  const width = Math.max(...xs) + 30 - left
  const height = Math.max(...ys) + 30 - top

  return (
    <figure className="diagram">
      <svg role="img" aria-label={`${points.length}장 배치도`} width={width * 1.6}
        viewBox={`${left} ${top} ${width} ${height}`}>
        {layout === 'waite' && <rect className="extra" x="-24" y="-29" width="32" height="52" rx="3" />}
        {points.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x="-16" y="-26" width="32" height="52" rx="3"
              className={!count && i === 12 ? 'extra' : undefined}
              transform={crossed && i === 1 ? 'rotate(90)' : undefined} />
            {/* 겹치는 두 번째 카드에 가려지지 않도록 첫 번호만 위로 옮긴다. */}
            <text y={crossed && i === 0 ? -13 : 5} textAnchor="middle">{i + 1}</text>
          </g>
        ))}
      </svg>
      {!count && points.length === 13 && <figcaption>점선 · 13번 선택 카드</figcaption>}
      {layout === 'waite' && <figcaption>점선 · 1번 아래의 대표 카드가 오른쪽을 바라보는 예시</figcaption>}
    </figure>
  )
}
