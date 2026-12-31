// 배열 순서는 배치 번호, 좌표는 카드 중심이다. 화면상 좌우 순서와 추첨 순서가 다른 배치도 그대로 표현한다.
type Point = [x: number, y: number]

function row(count: number): Point[] {
  return Array.from({ length: count }, (_, i) => [i * 44, 0])
}

// SVG에서는 아래가 양의 y축이다. 황도는 왼쪽에서 반시계, 월별은 위에서 시계 방향으로 돈다.
function circle(zodiac: boolean): Point[] {
  const points = Array.from({ length: 12 }, (_, i): Point => {
    const angle = zodiac ? Math.PI - i * Math.PI / 6 : -Math.PI / 2 + i * Math.PI / 6
    return [126 * Math.cos(angle), 126 * Math.sin(angle)]
  })
  return [...points, [0, 0]]
}

const column: Point[] = [[120, 64], [120, 0], [120, -64], [120, -128]]
const layouts = {
  single: row(1),
  pair: row(2),
  overlap: [[0, 0], [0, 5]],
  triple: row(3),
  triangle: [[0, 0], [-44, 64], [44, 64]],
  five: row(5),
  cross: [[0, 0], [-52, 0], [52, 0], [0, -64], [0, 64]],
  french: [[-52, 0], [52, 0], [0, -64], [0, 64], [0, 0]],
  horseshoe: [[-132, 132], [-104, 72], [-64, 24], [0, 0], [64, 24], [104, 72], [132, 132]],
  celtic: [[0, 0], [0, 5], [-60, 0], [60, 0], [0, -64], [0, 64], ...column],
  waite: [[0, 0], [0, 5], [0, -64], [0, 64], [-60, 0], [60, 0], ...column],
  zodiac: circle(true),
  months: circle(false),
  calendar: [...Array.from({ length: 12 }, (_, i): Point => [i % 4 * 44, Math.floor(i / 4) * 64]), [88, 192]],
  seasons: row(4),
  relation3: [[-44, 0], [44, 0], [0, 0]],
  relation5: [[-52, 0], [52, 0], [0, -64], [0, 0], [0, 64]],
  relation6: [[-44, 0], [44, 0], [0, 0], [0, 64], [-44, 64], [44, 64]],
} satisfies Record<string, Point[]>

export type Layout = keyof typeof layouts

export default function SpreadDiagram({ layout }: { layout: Layout }) {
  const points = layouts[layout]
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
              className={i === 12 ? 'extra' : undefined}
              transform={crossed && i === 1 ? 'rotate(90)' : undefined} />
            {/* 겹치는 두 번째 카드에 가려지지 않도록 첫 번호만 위로 옮긴다. */}
            <text y={crossed && i === 0 ? -13 : 5} textAnchor="middle">{i + 1}</text>
          </g>
        ))}
      </svg>
      {points.length === 13 && <figcaption>점선 · 13번 선택 카드</figcaption>}
      {layout === 'waite' && <figcaption>점선 · 1번 아래의 대표 카드가 오른쪽을 바라보는 예시</figcaption>}
    </figure>
  )
}
