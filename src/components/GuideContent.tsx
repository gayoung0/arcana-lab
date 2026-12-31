import SpreadDiagram from './SpreadDiagram'
import type { Layout } from '../data/layouts'

type Line = (string | { label: string; href: string } | { bold: string })[]

// 원문을 미리 구조화해 브라우저에서 Markdown을 해석하지 않고 표와 목록의 의미를 유지한다.
export type Block =
  | { heading: string }
  | { diagram: Layout }
  | { paragraph: Line }
  | { ordered: boolean; items: Line[] }
  | { table: string[][] }

function line(parts: Line) {
  return parts.map((part, i) => {
    if (typeof part === 'string') return part
    if ('bold' in part) return <strong key={i}>{part.bold}</strong>
    return <a key={i} href={part.href}>{part.label}</a>
  })
}

export default function GuideContent({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, i) => {
    if ('diagram' in block) return <SpreadDiagram key={i} layout={block.diagram} />
    if ('heading' in block) return <h2 key={i}>{block.heading}</h2>
    if ('paragraph' in block) return <p key={i}>{line(block.paragraph)}</p>
    if ('items' in block) {
      const List = block.ordered ? 'ol' : 'ul'
      return <List key={i}>{block.items.map((item, j) => <li key={j}>{line(item)}</li>)}</List>
    }
    const [header, ...rows] = block.table
    return (
      <div key={i} className="guide-table">
        <table>
          <thead><tr>{header.map((cell, j) => <th scope="col" key={j}>{cell}</th>)}</tr></thead>
          <tbody>{rows.map((row, j) => (
            <tr key={j}>{row.map((cell, k) => <td key={k}>{cell}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
    )
  })
}
