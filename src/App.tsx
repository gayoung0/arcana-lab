import { useState } from 'react'
import TarotCard from './components/TarotCard'
import { majorArcana } from './data/majorArcana'
import { drawThreeCards } from './utils/drawThreeCards'

export default function App() {
  const [spread, setSpread] = useState(() => drawThreeCards(majorArcana))

  function revealCard(id: number) {
    setSpread(current => current.map(item =>
      item.card.id === id && !item.isRevealed
        ? { ...item, isRevealed: true }
        : item
    ))
  }

  return (
    <main>
      <h1 lang="en">Arcana Lab</h1>
      <p>원하는 순서로 카드를 클릭해 공개하세요.</p>
      <section className="spread" aria-label="쓰리카드 스프레드">
        {spread.map((item, index) => (
          <TarotCard
            key={item.card.id}
            drawn={item}
            position={index + 1}
            onReveal={() => revealCard(item.card.id)}
          />
        ))}
      </section>
      <button type="button" className="redraw" onClick={() => setSpread(drawThreeCards(majorArcana))}>
        다시 뽑기
      </button>
    </main>
  )
}
