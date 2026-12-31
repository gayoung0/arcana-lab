import type { Method } from '../data/methods'
import { useBoardPoints } from '../utils/useBoardPoints'

type Props = {
  method: Method
  active?: number
  onHighlight?: (index?: number) => void
}

export default function MethodDiagram({ method, active, onHighlight }: Props) {
  // 추첨판과 같은 카드 중심과 순서를 사용하고, 카드 한 장의 너비와 행 높이만 SVG 단위로 바꾼다.
  const points = useBoardPoints(method.layout, method.roles.length)
  const xs = points.map(([x]) => x * 32)
  const ys = points.map(([, y]) => y * 64)
  const crossed = method.layout === 'overlap' || method.layout === 'celtic'
  const pad = method.layout === 'overlap' ? 32 : 19
  const left = Math.min(...xs) - pad
  const top = Math.min(...ys) - 31
  const width = Math.max(...xs) + pad - left
  const height = Math.max(...ys) + 31 - top

  return (
    <svg className="method-diagram" viewBox={[left, top, width, height].join(' ')}
      role={onHighlight ? 'group' : 'img'} aria-label={points.length + '장 배치도'}>
      {points.map((_, i) => (
        <g key={i} transform={`translate(${xs[i]} ${ys[i]})`}
          tabIndex={onHighlight ? 0 : undefined} className={active === i ? 'highlight' : undefined}
          aria-label={onHighlight && `${i + 1}번 ${method.roles[i]}`}
          onMouseEnter={() => onHighlight?.(i)} onMouseLeave={() => onHighlight?.()}
          onFocus={() => onHighlight?.(i)} onBlur={() => onHighlight?.()}>
          <rect x="-15" y="-26" width="30" height="52" rx="2.5"
            transform={crossed && i === 1 ? 'rotate(90)' : undefined} />
          {/* 교차 카드 아래에 놓인 첫 번째 번호는 가려지지 않는 위쪽 끝에 둔다. */}
          <text textAnchor="middle" y={crossed && i === 0 ? -17 : 5}>{i + 1}</text>
        </g>
      ))}
    </svg>
  )
}
