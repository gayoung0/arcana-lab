import { useState } from 'react'
import TarotCard from './components/TarotCard'
import { majorArcana } from './data/majorArcana'
import { drawCards } from './utils/drawCards'

// 선택 가능한 수량을 두 값으로 제한하고 같은 값을 추첨에도 사용한다.
type SpreadSize = 1 | 3
const labels = { 1: '원카드', 3: '쓰리카드' }

export default function App() {
  const [size, setSize] = useState<SpreadSize>(3)

  return (
    <main>
      <h1 lang="en">Arcana Lab</h1>
      <div className="spread-options" role="group" aria-label="스프레드 선택">
        {([1, 3] as const).map(count => (
          <button
            key={count}
            type="button"
            aria-pressed={size === count}
            onClick={() => setSize(count)}
          >
            {labels[count]}
          </button>
        ))}
      </div>
      {/* 수량이 바뀔 때만 React가 기존 회차와 회전 중인 DOM을 함께 교체한다.
          같은 버튼을 다시 누르면 key가 같아 공개 상태와 추첨 결과가 유지된다. */}
      <Spread key={size} size={size} />
    </main>
  )
}

function Spread({ size }: { size: SpreadSize }) {
  // 초기화 함수를 전달하면 카드를 공개해 다시 렌더링할 때 추첨을 반복하지 않는다.
  const [spread, setSpread] = useState(() => drawCards(majorArcana, size))

  function revealCard(id: number) {
    // 연속으로 클릭해도 앞선 공개 결과가 유지되도록 React가 전달하는 최신 상태를 사용한다.
    // map은 순서를 유지하고, 선택한 카드만 복사해 공개 여부를 바꾼다. 방향은 그대로 둔다.
    setSpread(current => current.map(item =>
      item.card.id === id && !item.isRevealed
        ? { ...item, isRevealed: true }
        : item
    ))
  }

  return (
    <>
      <p>{size === 1 ? '카드를 클릭해 공개하세요.' : '원하는 순서로 카드를 클릭해 공개하세요.'}</p>
      <section className="spread" aria-label={`${labels[size]} 스프레드`}>
        {/* React는 ID로 카드를 구별하고, 화면 읽기 프로그램에는 1부터 시작하는 위치를 안내한다. */}
        {spread.map((item, index) => (
          <TarotCard
            key={item.card.id}
            drawn={item}
            position={index + 1}
            onReveal={() => revealCard(item.card.id)}
          />
        ))}
      </section>
      {/* 클릭할 때마다 전체 덱에서 새로 뽑아 이전 회차의 공개 상태까지 한 번에 교체한다. */}
      <button type="button" className="redraw" onClick={() => setSpread(drawCards(majorArcana, size))}>
        다시 뽑기
      </button>
    </>
  )
}
