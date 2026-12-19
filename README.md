# status

dohyeon.kr 서비스 상태 페이지예요. 집 서버가 꺼져도 보이도록 GitHub Pages에서 열려요.

- 페이지: https://dohyeon-kr.github.io/status/ (DNS를 붙이면 https://status.dohyeon.kr)
- 공지 원본: `status.json` 하나. 이 파일만 고치면 페이지와 사이트 배너(다짐·주도피아·회의록)가 바뀌어요.
- 배너는 `https://raw.githubusercontent.com/dohyeon-kr/status/main/status.json` 을 읽어요(최대 5분 늦게 반영).

## status.json

| 키 | 뜻 |
|---|---|
| `state` | `normal`(정상) · `scheduled`(점검 예정, 사이트에 배너가 떠요) · `maintenance`(점검 중) |
| `title` | 한 줄 제목. `normal`이 아니면 꼭 써요 |
| `message` | 짧은 안내 |
| `start`, `end` | 점검 시각, 예: `2026-12-24T02:00:00+09:00`. `end`가 지나면 배너와 공지가 저절로 사라져요 |
| `services` | 영향받는 서비스 이름 목록, 예: `["다짐", "주도피아"]` |
| `sites` | (선택) 배너를 띄울 사이트만 고르기: `dajim`, `judopia`, `meeting`. 없으면 세 곳 모두 |
| `updated` | 고친 시각 |

예시(점검 예정):

```json
{
  "state": "scheduled",
  "title": "12월 24일 새벽 서버 점검",
  "message": "점검하는 동안 잠시 접속할 수 없어요.",
  "start": "2026-12-24T02:00:00+09:00",
  "end": "2026-12-24T04:00:00+09:00",
  "services": ["다짐", "주도피아", "회의록"],
  "updated": "2026-12-20T10:00:00+09:00"
}
```

끝나면 `state`를 `normal`로, `title`·`message`를 빈 값으로 되돌려요. 푸시하면 CI가 JSON 형식을 검사해요.

## 서버가 꺼졌을 때 대신 보여 주기 (worker/)

`worker/worker.js`는 Cloudflare Worker예요. 요청을 집 서버로 그대로 보내고, 서버가 응답하지 않거나 502·503·504·52x를 돌려주면 이 상태 페이지를 503으로 보여 줘요. API 요청에는 503 JSON을 줘요.

2026-12-19에 켰어요(Cloudflare 계정의 Worker `dohyeon-status-fallback`).

- DNS: `status` CNAME → `dohyeon-kr.github.io` (DNS only), Pages 커스텀 도메인·HTTPS 강제 켬.
- DNS: `dajim`, `judopia`, `meeting` CNAME → `dohyeon.chickenkiller.com` (프록시). 다른 이름은 와일드카드(DNS only) 그대로, `studio.dohyeon.kr`도 그대로예요.
- Worker 경로: `dajim.dohyeon.kr/*`, `judopia.dohyeon.kr/*`, `meeting.dohyeon.kr/*`.
- 서버 nginx는 `/etc/nginx/conf.d/cloudflare-realip.conf`로 실제 방문자 IP를 봐요.
- 되돌리기: 세 프록시 레코드를 지우면 와일드카드(DNS only)로 돌아가요. Worker 경로도 같이 지워요.
- 주의: Cloudflare 무료 플랜은 원본 응답을 100초까지만 기다려요(넘으면 524 → 이 Worker가 503을 줘요). 업로드 한도는 100MB예요.
- 코드를 바꾸면 `worker.js`를 다시 올려요(`npx wrangler deploy` 또는 Cloudflare API로 같은 이름 스크립트 PUT).
