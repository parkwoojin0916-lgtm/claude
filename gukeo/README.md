# 박우진의 문제 풀이장

내신 비문학 지문 4개를 위·탭으로 넘기며 푸는 문제 풀이 사이트.

- 배포 주소: https://pwj-munje-puljangi.netlify.app
- Netlify 프로젝트: `pwj-munje-puljangi`

## 구조

```
gukeo/
├── index.html          화면 틀
├── assets/
│   ├── style.css       디자인
│   └── app.js          탭 전환 · 채점 · 해설 · 타이머 · 저장
├── data/
│   ├── passage1.js     지문 1 — 돈을 많이 벌면 삶이 더 나아질까 (20문항 / 78.6점)
│   ├── passage2.js     지문 2 — 삶과 맞닿은 예술 (20문항 / 78.2점)
│   ├── passage3.js     지문 3 — 평화의 반대는 무엇일까 (20문항 / 77.8점)
│   └── passage4.js     지문 4 — 탄소 술래잡기: 이산화 탄소 포집·활용·저장 (10문항 / 38.0점)
├── ANALYSIS.md         중간고사 시험지 분석 = 출제 기준서
└── netlify.toml
```

**지문을 추가할 때는 `data/passageN.js` 한 파일만 바꿉니다.** 나머지는 건드리지 않습니다.

## 기능

- 상단 탭으로 지문 1~4 전환 (지문별로 푼 개수 / 맞은 개수 표시)
- 왼쪽 지문 · 오른쪽 문제 (휴대폰에서는 위아래로)
- 선지 선택 → `채점하기` → 정답·오답 표시 + 선지별 해설
- 문항별 `이 문제만 정답·해설 보기`
- 풀이 시간 타이머 (버튼 두 번 누르면 초기화)
- 선택한 답은 브라우저에 저장되어 새로고침해도 남아 있음

## 지문 데이터 형식

```js
window.PASSAGES.push({
  slot: 2,                      // 1~4 (탭 번호)
  title: '지문 제목',
  meta: '사회 · 매체',           // 오른쪽 위 작은 글씨
  questionRange: '1~4',
  source: '출처',
  text: `<p><span class="para-label">(가)</span> 본문...</p>`,
  questions: [{
    number: 1,
    type: '밑줄 개념 이해',
    points: 3.5,
    stem: '㉠~㉤에 대한 이해로 적절하지 <strong>않은</strong> 것은?',
    bogi: '<p>〈보기〉 내용 (없으면 생략)</p>',
    choices: ['①번 선지', '②번 선지', '③번 선지', '④번 선지', '⑤번 선지'],
    answer: 4,                  // 정답 번호 (1부터)
    explanation: '전체 해설',
    choiceNotes: ['①해설', '②해설', '③해설', '④해설', '⑤해설'],
    tip: '풀이 요령 (선택)'
  }]
});
```

지문 본문에서 쓸 수 있는 표시:

| 표시 | 쓰는 법 |
|---|---|
| 밑줄 | `<span class="u">㉠설계의 일부</span>` |
| 네모 | `<span class="box">인출 간섭</span>` |
| 음영 | `<span class="mark">강조할 말</span>` |
| [A] 구간 | `<span class="bracket-a" data-label="[A]">문단 전체</span>` |
| 문단 기호 | `<span class="para-label">(가)</span>` |

〈보기〉 안에서는 `<ul><li>`(학생 A·B·C 형식), `<table>`(작문 목적·예상 독자 표),
`<div class="bogi-sub">소제목</div>`을 쓸 수 있습니다.

## 다시 배포하기

```bash
cd gukeo
npx -y @netlify/mcp@latest --site-id 3f87016e-0c9c-4eb1-a21a-8334167800ed --proxy-path "<deploy-site 도구가 주는 경로>"
```

## 로컬에서 확인

```bash
cd gukeo && python3 -m http.server 8777
# http://localhost:8777
```

## 회차 구분

지문 데이터에 `rounds: { 1: '설명', 2: '설명' }` 을 두고 각 문항에 `round: 1` 또는
`round: 2` 를 붙이면, 문제 목록에 회차 구분선이 들어갑니다. `round` 가 없는 문항은
1회차로 처리됩니다.

```js
rounds: { 1: '기본 세트 — …', 2: '심화 세트 — …' },
questions: [
  { number: 1,  round: 1, … },
  { number: 11, round: 2, … }
]
```
