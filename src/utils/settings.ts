import { createContext, useContext, useState } from 'react'
import { groups, initialMethod, startingAt, type Method } from '../data/methods'

export type Settings = {
  method: Method
  includeReversed: boolean
  showPositions: boolean
  animations: boolean
}

const defaults: Settings = {
  method: initialMethod,
  includeReversed: true,
  showPositions: true,
  animations: true,
}
const key = 'arcana-lab.settings'

// 저장된 설명이나 배치를 그대로 신뢰하지 않고 현재 지원하는 방식에서 다시 만든다.
function restoreMethod(value: unknown) {
  if (!value || typeof value !== 'object') return defaults.method
  const saved = value as Partial<Method>
  const base = groups.flat().find(item => item.spreadId === saved.spreadId
    && item.layout === saved.layout && item.label === saved.label)
  if (!base) return defaults.method
  const month = saved.startMonth
  return month && Number.isInteger(month) && month >= 1 && month <= 12 ? startingAt(base, month) : base
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return { settings: defaults, error: '' }
    const saved = JSON.parse(raw)
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new Error()
    // false도 유효한 선택이다. 빠졌거나 타입이 다른 항목만 기본값으로 채운다.
    const settings: Settings = {
      method: restoreMethod(saved.method),
      includeReversed: typeof saved.includeReversed === 'boolean' ? saved.includeReversed : defaults.includeReversed,
      showPositions: typeof saved.showPositions === 'boolean' ? saved.showPositions : defaults.showPositions,
      animations: typeof saved.animations === 'boolean' ? saved.animations : defaults.animations,
    }
    return { settings, error: '' }
  } catch {
    return { settings: defaults, error: '설정을 불러올 수 없어 기본값을 사용합니다.' }
  }
}

// 라우터 위에서 한 번만 상태를 만들고 추첨 툴바와 설정 화면에 같은 값을 제공한다.
export function useSettingsState() {
  const [state, setState] = useState(loadSettings)

  // 사용자 조작 때만 저장한다. 첫 렌더링이나 페이지 이동으로 기존 값을 덮어쓰지 않는다.
  function update(changes: Partial<Settings>) {
    const settings = { ...state.settings, ...changes }
    const { spreadId, layout, label, startMonth } = settings.method
    try {
      localStorage.setItem(key, JSON.stringify({ ...settings, method: { spreadId, layout, label, startMonth } }))
      setState({ settings, error: '' })
    } catch {
      setState({ settings, error: '설정을 저장하지 못했습니다. 변경 내용은 현재 화면을 새로고침하기 전까지만 유지됩니다.' })
    }
  }

  function reset() {
    try {
      // 기록과 메모가 들어 있는 별도 키는 건드리지 않는다.
      localStorage.removeItem(key)
      setState({ settings: defaults, error: '' })
    } catch {
      setState({ ...state, error: '설정을 초기화하지 못했습니다. 브라우저 저장 권한을 확인해 주세요.' })
    }
  }

  return { ...state, update, reset }
}

export const SettingsContext = createContext<ReturnType<typeof useSettingsState> | null>(null)

export function useSettings() {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('설정 제공자가 필요합니다.')
  return value
}
