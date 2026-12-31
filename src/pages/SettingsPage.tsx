import { useRef, useState } from 'react'
import SpreadPicker from '../components/SpreadPicker'
import { methodLabel } from '../data/methods'
import { useSettings } from '../utils/settings'
import './settings.scss'

type SwitchProps = { label: string; hint: string; checked: boolean; onToggle: () => void }

function Switch({ label, hint, checked, onToggle }: SwitchProps) {
  return (
    <button className="setting-row" role="switch" aria-checked={checked} aria-label={label} onClick={onToggle}>
      <span><strong>{label}</strong><small>{hint}</small></span>
      <span className="track" aria-hidden="true" />
    </button>
  )
}

export default function SettingsPage() {
  const { settings, update, reset, error } = useSettings()
  const { method, includeReversed, showPositions, animations } = settings
  const [choosing, setChoosing] = useState(false)
  const confirmation = useRef<HTMLDialogElement>(null)

  return (
    <main className="settings">
      <h1>설정</h1>
      <p>변경한 설정은 이 브라우저에 자동으로 저장됩니다.</p>
      {error && <p role="alert">{error}</p>}
      <section>
        <h2>추첨 설정</h2>
        <button className="setting-row" aria-haspopup="dialog" onClick={() => setChoosing(true)}>
          <span><strong>기본 스프레드</strong>
            <small>처음 타로 뽑기에 들어갈 때 사용합니다.</small>
            <span className="choice">{method.name} · {methodLabel(method)}
              {method.spreadId === '8' && ' · ' + (method.startMonth ?? 1) + '월 시작'}</span>
          </span>
          <span className="change">변경</span>
        </button>
        <Switch label="역위치 포함" hint="끄면 다음 추첨부터 정위치만 나옵니다."
          checked={includeReversed} onToggle={() => update({ includeReversed: !includeReversed })} />
      </section>
      <section>
        <h2>화면 및 접근성</h2>
        <Switch label="위치별 의미 표시" hint="끄면 추첨 화면에 위치 설명 대신 번호를 표시합니다."
          checked={showPositions} onToggle={() => update({ showPositions: !showPositions })} />
        <Switch label="애니메이션" hint="카드와 사전의 전환 효과를 사용합니다. 기기의 동작 줄이기 설정이 우선합니다."
          checked={animations} onToggle={() => update({ animations: !animations })} />
      </section>
      <section>
        <h2>설정 초기화</h2>
        <div className="setting-row">
          <small>기록과 메모는 그대로 유지됩니다.</small>
          <button className="change" aria-haspopup="dialog" onClick={() => confirmation.current?.showModal()}>설정 초기화</button>
        </div>
      </section>
      {choosing && <SpreadPicker current={method} onClose={() => setChoosing(false)}
        onSelect={item => {
          update({ method: item })
          setChoosing(false)
        }} />}
      <dialog ref={confirmation} aria-labelledby="reset-title">
        <header><h2 id="reset-title">설정을 기본값으로 되돌릴까요?</h2></header>
        <p>저장한 기록과 메모, 진행 중인 추첨은 유지됩니다.</p>
        <footer>
          <button onClick={() => confirmation.current?.close()}>취소</button>
          <button className="confirm" onClick={() => {
            reset()
            confirmation.current?.close()
          }}>초기화</button>
        </footer>
      </dialog>
    </main>
  )
}
