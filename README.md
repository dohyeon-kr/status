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

켜려면 Cloudflare에 오너 로그인이 필요해요(무료 플랜 안에서 돼요).

1. DNS: `status` CNAME → `dohyeon-kr.github.io` (DNS only). 그다음 저장소 Settings → Pages → Custom domain에 `status.dohyeon.kr`.
2. DNS: `dajim`, `judopia`, `meeting` 레코드를 프록시(주황 구름)로 바꿔요. 지금은 와일드카드 DDNS CNAME이라, 세 이름에 `dohyeon.chickenkiller.com` CNAME을 만들고 프록시를 켜요. SSL/TLS 모드는 Full (strict).
   `studio.dohyeon.kr`은 건드리지 않아요(오너 결정).
3. Worker 배포: `cd worker && npx wrangler login && npx wrangler deploy`. 무료 한도는 하루 10만 요청이에요. 대시보드의 Worker 경로에서 한도를 넘으면 그냥 통과(Fail open)하게 둬요.
4. 서버 nginx는 Cloudflare 뒤에서도 실제 방문자 IP를 보도록 `/etc/nginx/conf.d/cloudflare-realip.conf`를 이미 켜 두었어요.
