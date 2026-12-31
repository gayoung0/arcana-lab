import { spreads } from './learning'
import type { Layout } from './layouts'

export type Method = {
  spreadId: string
  name: string
  layout: Layout
  label: string
  startMonth?: number
  roles: string[]
}

// 사전의 표는 첫 줄이 제목이다. 투·쓰리카드는 한 행이 한 방식이고 나머지는 한 행이 한 위치다.
function rows(id: string, index = 0) {
  const spread = spreads.find(item => item.id === id)!
  return spread.blocks.filter(block => 'table' in block)[index].table.slice(1)
}

function positions(id: string, index = 0) {
  return rows(id, index).map(row => row.slice(1).join(' · '))
}

function method(spreadId: string, layout: Layout, label: string, roles: string[]): Method {
  const name = spreads.find(item => item.id === spreadId)!.name.replace(' 스프레드', '')
  return { spreadId, name, layout, label, roles }
}

function shortReading(id: string, layout: Layout) {
  const choices = rows(id).map(([title, ...roles]) => {
    const label = title === '문제 탐색' ? '상황·조언'
      : title === '시간의 흐름' ? '과거·현재·미래'
      : title === '문제 해결' ? '상황·장애물·조언'
      : title === '선택 분석' ? '선택 비교' : title
    return method(id, layout, label, roles)
  })
  return [...choices, method(id, layout, '자유 해석', Array(id === '2' ? 2 : 3).fill(''))]
}

function annual(id: string, layout: Layout, label: string) {
  const roles = positions(id)
  return [
    method(id, layout, label + ' · 12장', roles.slice(0, 12)),
    method(id, layout, label + ' · 종합 포함 13장', roles),
  ]
}

const seasons = positions('9')
// 한 그룹은 선택 창의 한 칸이다. 사전 ID가 다른 두 원형 배치도 각자 위치 정보를 유지한다.
export const groups: Method[][] = [
  ['오늘의 주제', '조언', '현재 상태', '카드 의미 학습', '자유 해석'].map(label =>
    method('1', 'single', label, [label === '자유 해석' ? '' : label])),
  [...shortReading('2', 'pair'), method('2', 'overlap', '교차형', ['중심 상황', '장애물 또는 영향'])],
  [...shortReading('3', 'triple'), ...shortReading('3', 'triangle')],
  seasons.map((season, i) => method('9', 'seasons', season.split('의')[0] + ' 시작',
    [...seasons.slice(i), ...seasons.slice(0, i)])),
  [method('4', 'five', '가로형', positions('4')), method('4', 'cross', '십자형', positions('4', 1)),
    method('4', 'french', '프랑스식 십자형 · 직접 추첨', positions('4', 2))],
  [method('10', 'relation3', '3장', positions('10')), method('10', 'relation5', '5장', positions('10', 1)),
    method('10', 'relation6', '6장', positions('10', 2))],
  [method('5', 'horseshoe', '아치형 · 숨은 영향과 조언', positions('5')),
    method('5', 'horseshoe', '아치형 · Kenner / Moore', positions('5', 1)),
    method('5', 'horseshoeU', 'U자형 · 숨은 영향과 조언', positions('5')),
    method('5', 'horseshoeU', 'U자형 · Kenner / Moore', positions('5', 1))],
  [method('6', 'celtic', '현대식', positions('6'))],
  [...annual('8', 'months', '12개월 원형'), ...annual('8', 'calendar', '12개월 달력형'),
    ...annual('7', 'zodiac', '황도 12궁')],
]

export const initialMethod = groups[2][0]

export function methodLabel(item: Method) {
  if (item.layout === 'triangle') return '삼각형 · ' + item.label
  if (item.layout === 'triple') return '가로형 · ' + item.label
  return item.label
}

// 12개 월만 순환시켜 종합 카드가 항상 마지막에 남도록 한다.
export function startingAt(item: Method, month: number): Method {
  if (item.spreadId !== '8' || month === 1) return item
  const roles = item.roles
  return { ...item, startMonth: month,
    roles: [...roles.slice(month - 1, 12), ...roles.slice(0, month - 1), ...roles.slice(12)] }
}
