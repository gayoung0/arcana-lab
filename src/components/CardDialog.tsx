import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { meanings } from '../data/meanings'
import type { DrawnCard } from '../types/tarot'

type Props = { item: DrawnCard; position: string; onClose: () => void }

export default function CardDialog({ item, position, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [show, setShow] = useState(false)
  const { card, orientation } = item
  const reversed = orientation === 'reversed'
  const meaning = meanings[card.id][orientation]

  // 기본 dialog가 배경 입력을 차단하고 닫힐 때 원래 카드로 포커스를 돌려준다.
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog className="card-dialog" ref={ref} onCancel={onClose} aria-labelledby="card-title">
      <button className="close" onClick={onClose}>닫기</button>
      <div className="card-view">
        <img src={card.imagePath} data-orientation={orientation} alt={card.nameKo + ' 카드 그림'} />
        <div>
          <h2 id="card-title">{card.id}번 {card.nameKo} <span lang="en">{card.nameEn}</span></h2>
          <strong>{reversed ? '역위치' : '정위치'}</strong>
          <p>{position}</p>
          <button aria-expanded={show} onClick={() => setShow(!show)}>{show ? '의미 숨기기' : '의미 보기'}</button>
          {/* 방향별 원문 중 첫 문장만 인용하고 나머지는 사전에서 확인한다. */}
          {show && <div className="summary">
            <h3>핵심 키워드</h3>
            <p>{meaning.keywords.join(', ')}</p>
            <p>{meaning.details[0]}</p>
          </div>}
          <Link onClick={onClose} to={'/guide/cards/' + card.id + (reversed ? '?orientation=reversed' : '')}>
            카드 사전에서 자세히 보기
          </Link>
        </div>
      </div>
    </dialog>
  )
}
