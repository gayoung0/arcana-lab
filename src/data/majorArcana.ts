import type { CardData } from '../types/tarot'

// RWS 순서(8번 힘, 11번 정의)를 유지한다. 추첨은 각 ID가 덱에 한 번만 등장한다고 가정한다.
export const majorArcana: readonly CardData[] = [
  { id: 0, nameKo: '바보', nameEn: 'The Fool', imagePath: '/images/tarot/major/00-fool.webp' },
  { id: 1, nameKo: '마법사', nameEn: 'The Magician', imagePath: '/images/tarot/major/01-magician.webp' },
  { id: 2, nameKo: '여사제', nameEn: 'The High Priestess', imagePath: '/images/tarot/major/02-high-priestess.webp' },
  { id: 3, nameKo: '여황제', nameEn: 'The Empress', imagePath: '/images/tarot/major/03-empress.webp' },
  { id: 4, nameKo: '황제', nameEn: 'The Emperor', imagePath: '/images/tarot/major/04-emperor.webp' },
  { id: 5, nameKo: '교황', nameEn: 'The Hierophant', imagePath: '/images/tarot/major/05-hierophant.webp' },
  { id: 6, nameKo: '연인', nameEn: 'The Lovers', imagePath: '/images/tarot/major/06-lovers.webp' },
  { id: 7, nameKo: '전차', nameEn: 'The Chariot', imagePath: '/images/tarot/major/07-chariot.webp' },
  { id: 8, nameKo: '힘', nameEn: 'Strength', imagePath: '/images/tarot/major/08-strength.webp' },
  { id: 9, nameKo: '은둔자', nameEn: 'The Hermit', imagePath: '/images/tarot/major/09-hermit.webp' },
  { id: 10, nameKo: '운명의 수레바퀴', nameEn: 'Wheel of Fortune', imagePath: '/images/tarot/major/10-wheel-of-fortune.webp' },
  { id: 11, nameKo: '정의', nameEn: 'Justice', imagePath: '/images/tarot/major/11-justice.webp' },
  { id: 12, nameKo: '매달린 남자', nameEn: 'The Hanged Man', imagePath: '/images/tarot/major/12-hanged-man.webp' },
  { id: 13, nameKo: '죽음', nameEn: 'Death', imagePath: '/images/tarot/major/13-death.webp' },
  { id: 14, nameKo: '절제', nameEn: 'Temperance', imagePath: '/images/tarot/major/14-temperance.webp' },
  { id: 15, nameKo: '악마', nameEn: 'The Devil', imagePath: '/images/tarot/major/15-devil.webp' },
  { id: 16, nameKo: '탑', nameEn: 'The Tower', imagePath: '/images/tarot/major/16-tower.webp' },
  { id: 17, nameKo: '별', nameEn: 'The Star', imagePath: '/images/tarot/major/17-star.webp' },
  { id: 18, nameKo: '달', nameEn: 'The Moon', imagePath: '/images/tarot/major/18-moon.webp' },
  { id: 19, nameKo: '태양', nameEn: 'The Sun', imagePath: '/images/tarot/major/19-sun.webp' },
  { id: 20, nameKo: '심판', nameEn: 'Judgement', imagePath: '/images/tarot/major/20-judgement.webp' },
  { id: 21, nameKo: '세계', nameEn: 'The World', imagePath: '/images/tarot/major/21-world.webp' },
]
