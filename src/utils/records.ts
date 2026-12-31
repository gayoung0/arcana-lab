import { useMemo, useSyncExternalStore } from 'react'
import { groups, type Method } from '../data/methods'
import { majorArcana } from '../data/majorArcana'
import type { DrawnCard, Orientation } from '../types/tarot'

export type Note = { title: string; memo: string }
export type Round = {
  roundId: string
  drawnAt: number
  includeReversed: boolean
  method: Method
  cards: DrawnCard[]
}

// 배열 순서가 배치 순서다. 방식에는 시작 월과 당시 위치 설명까지 남기고 그림은 ID로 찾는다.
export type ReadingRecord = Note & Omit<Round, 'cards'> & {
  id: string
  updatedAt: number
  summary: boolean
  cards: { id: number; orientation: Orientation }[]
}

const key = 'arcana-lab.readings'
const version = 1
const changed = 'arcana-lab:readings'
const deck = new Map(majorArcana.map(card => [card.id, card]))
const methods = groups.flat()

// 모바일에서 로컬 개발 서버에 HTTP로 접속해도 회차와 기록을 구분할 수 있게 한다.
export function createId() {
  return crypto.getRandomValues(new Uint32Array(4)).join('-')
}

export function restoreCards(record: ReadingRecord): DrawnCard[] {
  return record.cards.map(({ id, orientation }) => ({
    card: deck.get(id)!, orientation, isRevealed: true,
  }))
}

function validDate(value: number) {
  return Number.isSafeInteger(value) && Number.isFinite(new Date(value).getTime())
}

// JSON은 타입 선언을 보장하지 않는다. 배치 좌표나 카드가 없는 상태로 화면에 전달하지 않는다.
function valid(record: ReadingRecord) {
  const { method, cards, includeReversed } = record
  const { startMonth = 1 } = method
  return [record.id, record.roundId].every(id => typeof id === 'string' && /^[a-z0-9-]+$/i.test(id))
    && validDate(record.drawnAt) && validDate(record.updatedAt)
    && typeof record.title === 'string' && typeof record.memo === 'string'
    && typeof includeReversed === 'boolean'
    && Array.isArray(cards) && record.summary === (cards.length === 13)
    && methods.some(item => item.spreadId === method.spreadId && item.name === method.name
      && item.layout === method.layout && item.label === method.label && item.roles.length === cards.length)
    && Number.isInteger(startMonth) && startMonth >= 1 && startMonth <= 12 && (startMonth === 1 || method.spreadId === '8')
    && Array.isArray(method.roles) && method.roles.length === cards.length
    && method.roles.every(role => typeof role === 'string')
    && cards.every(({ id, orientation }) => deck.has(id)
      && (orientation === 'upright' || (includeReversed && orientation === 'reversed')))
    && new Set(cards.map(card => card.id)).size === cards.length
}

function read() {
  try {
    return localStorage.getItem(key)
  } catch {
    return undefined
  }
}

function parse(raw: ReturnType<typeof read>): ReadingRecord[] {
  if (raw === null) return []
  if (raw === undefined) throw new Error('브라우저 저장소에 접근할 수 없습니다.')
  try {
    const data = JSON.parse(raw)
    const records: ReadingRecord[] = data.records
    if (data.version === version && Array.isArray(records) && records.every(valid)
      && new Set(records.map(item => item.id)).size === records.length
      && new Set(records.map(item => item.roundId)).size === records.length) {
      return records.sort((a, b) => b.drawnAt - a.drawnAt)
    }
  } catch {
    // 일부만 읽고 다시 저장하면 복구 가능한 원본까지 잃으므로 쓰기도 중단한다.
  }
  throw new Error('기록 형식이나 버전을 확인할 수 없습니다. 기존 데이터는 그대로 보존됩니다.')
}

function subscribe(refresh: () => void) {
  window.addEventListener(changed, refresh)
  window.addEventListener('storage', refresh)
  return () => {
    window.removeEventListener(changed, refresh)
    window.removeEventListener('storage', refresh)
  }
}

// 같은 탭의 저장과 다른 탭의 변경을 함께 반영한다. 원문이 바뀔 때만 다시 해석한다.
export function useRecords() {
  const raw = useSyncExternalStore(subscribe, read)
  return useMemo(() => {
    try {
      return { records: parse(raw), error: '' }
    } catch (error) {
      return { records: [], error: (error as Error).message }
    }
  }, [raw])
}

function write(records: ReadingRecord[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ version, records }))
  } catch {
    throw new Error('변경을 저장하지 못했습니다. 브라우저 저장 권한과 남은 공간을 확인해 주세요.')
  }
  window.dispatchEvent(new Event(changed))
}

export function saveRound(round: Round, note: Note) {
  if (!round.cards.every(card => card.isRevealed)) throw new Error('모든 카드를 공개해 주세요.')
  const records = parse(read())
  if (records.some(item => item.roundId === round.roundId)) throw new Error('이미 저장된 회차입니다.')
  const record = {
    ...round, ...note, id: createId(), updatedAt: Date.now(),
    summary: round.cards.length === 13,
    cards: round.cards.map(({ card, orientation }) => ({ id: card.id, orientation })),
  }
  if (!valid(record)) throw new Error('추첨 결과를 확인할 수 없습니다.')
  write([record, ...records])
}

// 변경 직전에 다시 읽고, 수정 시에는 사용자 입력 두 항목만 교체한다.
export function changeRecord(id: string, note: Note | null) {
  const records = parse(read())
  const index = records.findIndex(item => item.id === id)
  if (index < 0) throw new Error('기록을 찾을 수 없습니다.')
  if (note === null) records.splice(index, 1)
  else records[index] = { ...records[index], title: note.title, memo: note.memo, updatedAt: Date.now() }
  write(records)
}
