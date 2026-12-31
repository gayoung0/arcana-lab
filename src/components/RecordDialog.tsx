import { useLayoutEffect, useRef, useState } from 'react'
import type { Note } from '../utils/records'

type Props = { onClose: () => void } & (
  | { mode: '결과 저장' | '기록 수정'; note?: Note; onSubmit: (note: Note) => void }
  | { mode: '기록 삭제'; onSubmit: () => void }
)

export default function RecordDialog(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState('')
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog className="record-dialog" ref={dialog} onCancel={props.onClose} aria-label={props.mode}>
      <form onSubmit={event => {
        event.preventDefault()
        // 저장이 실패하면 입력을 유지한다. 취소 시에는 폼과 함께 초안만 사라진다.
        try {
          if (props.mode === '기록 삭제') props.onSubmit()
          else {
            const fields = new FormData(event.currentTarget)
            props.onSubmit({ title: String(fields.get('title')).trim(), memo: String(fields.get('memo')) })
          }
          props.onClose()
        } catch (cause) {
          setError((cause as Error).message)
        }
      }}>
        <header><h2>{props.mode}</h2></header>
        {props.mode === '기록 삭제' ? <p>이 기록을 삭제할까요? 삭제한 기록은 되돌릴 수 없습니다.</p> : <>
          <label>제목 또는 질문 (선택)<input name="title" defaultValue={props.note?.title} /></label>
          <label>나의 해석 및 메모 (선택)<textarea rows={6} name="memo" defaultValue={props.note?.memo} /></label>
        </>}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" onClick={props.onClose}>취소</button>
          <button className="confirm">{props.mode === '기록 삭제' ? '삭제' : '저장'}</button>
        </footer>
      </form>
    </dialog>
  )
}
