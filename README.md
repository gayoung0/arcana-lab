# Arcana Lab

타로 카드를 뽑고 자신의 해석을 먼저 떠올린 뒤 카드의 의미를 살펴보는 오락·학습용 웹앱입니다. 확정적인 운세나 미래 예측을 제공하지 않습니다.

React와 TypeScript(TSX), SCSS, Vite를 사용합니다.

## 쓰리카드 스프레드

- 첫 접속 시 메이저 아르카나 22장에서 서로 다른 세 장을 뽑습니다. 각 카드의 정위치와 역위치는 독립적으로 50% 확률로 정해집니다.
- 원하는 순서로 카드를 클릭하거나 Tab으로 이동해 Enter 또는 Space를 누르면 번호, 한국어·영어 이름과 방향이 표시됩니다.
- 공개 순서와 관계없이 카드의 위치와 방향은 유지됩니다. 언제든 **다시 뽑기**를 누르면 전체 덱에서 새로 뽑고 모두 뒷면으로 시작합니다.
- 새로고침하면 새 회차가 시작됩니다. 추첨 기록은 저장되지 않습니다.

## 로컬 실행

Node.js 24.14.0과 npm 11.9.0에서 확인했습니다. 처음 내려받은 경우 프로젝트 폴더에서 다음 명령을 실행합니다.

```sh
npm ci
npm run dev
```

터미널의 Local 주소를 브라우저에서 엽니다. 서버를 종료하려면 터미널에서 Ctrl+C를 누릅니다. localhost 연결이 지연되면 서버를 종료한 뒤 `npm run dev -- --host 127.0.0.1`로 실행해 보세요.

## 검사와 빌드

| 명령 | 동작 |
| --- | --- |
| `npm run typecheck` | TypeScript 타입 검사 |
| `npm run lint` | ESLint로 코드와 React Hook 규칙 검사 |
| `npm run build` | 타입 검사 후 dist 폴더에 배포용 파일 생성 |
| `npm run preview` | 빌드 결과를 로컬에서 미리 보기 |

## 코드와 문서

`index.html`에서 `src/main.tsx`를 불러옵니다. 이 파일은 `src/App.tsx`의 화면을 root 요소에 표시하고 `src/index.scss`의 스타일을 적용합니다.

[개발 지침](AGENTS.md) · [요구사항](docs/requirements.md) · [로드맵](docs/roadmap.md)
