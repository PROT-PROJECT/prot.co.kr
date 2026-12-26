# PROT Web (prot.co.kr)

> 헬스장 회원앱, 트레이너앱, 대표·관리자 웹의 화면 전체와 앱 껍데기

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-8-119EFF?style=flat-square&logo=capacitor&logoColor=white)

회원, 트레이너, 센터 대표, 관리자가 쓰는 화면을 한 Next.js 프로젝트에서 제공합니다. iOS/Android 앱(`native/`, Capacitor)은 **배포된 이 웹 화면을 띄우는 웹뷰**입니다. 서버는 [api.prot.co.kr](https://github.com/PROT-PROJECT/api.prot.co.kr) 입니다.

---

## 화면 구성

| 대상 | 위치 | 주요 화면 |
|------|------|-----------|
| 회원앱 | `app/(user)` | 홈, PT, 체크인, 루틴·운동 기록, 트레이너, 메시지, 알림, 소식, 마이페이지 |
| 트레이너앱 | `app/trainer` | 홈, 일정, 레슨, 회원, 메시지, 알림, 소식, 마이페이지 |
| 대표 웹 | `app/owner` | 센터 운영 콘솔, 로그인·가입·비밀번호 재설정 |
| 관리자 | `app/admin` | 전체 서비스 관리 |

화면이 부르는 API 는 `lib/api`, 서버 라우트는 api 저장소의 `routes/api.php` 에 있습니다.

## 구조

```
Client (Next.js, 웹/모바일 웹뷰) ──REST──→ api.prot.co.kr (Laravel)
        │                                      │
        └──── WebSocket (Reverb) ──────────────┘ 채팅·알림
iOS/Android 앱 (Capacitor, native/) = 배포된 웹을 띄우는 웹뷰
```

```
app/         화면 (user / trainer / owner / admin)
components/  공용 컴포넌트
hooks/       공용 훅
lib/api/     서버 API 호출
lib/util/    유틸 (nativePlugin.js: 네이티브 기능 호출)
enums/       상수
native/      Capacitor 앱 껍데기 (Android, iOS)
```

> 웹을 배포하면 이미 설치된 예전 앱에도 바로 적용됩니다. `native/` 변경은 스토어에 새 빌드를 올려야 적용됩니다. 네이티브 기능은 `lib/util/nativePlugin.js` 로 불러 예전 앱에서도 깨지지 않게 합니다.

## 시작하기

필요: Node 22

```bash
npm ci
# .env.local 에 로컬 서버(8100), Reverb(8180) 주소를 넣는다 (git 에 올리지 않음)
npm run dev                        # http://localhost:3000
```

로컬 서버는 api 저장소 README 를 따라 먼저 띄웁니다. 토스, 카카오맵 키는 비워 두면 결제와 지도만 동작하지 않습니다.

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 (CI 가 이것으로 검증) |
| `npm run start` | 빌드 결과 실행 |
| `npm run cap:user` / `cap:trainer` | 회원앱 / 트레이너앱 Capacitor 설정 생성 |

## 브랜치와 PR

- 항상 `origin/dev` 에서 새 브랜치 → PR(base `dev`). **`dev`, `main` 에 직접 push 하지 않습니다.**
- `main` 으로 가는 PR 은 `dev` 에서만 올릴 수 있습니다 (CI `Gate` 가 검사).
- 커밋 메시지: `feat: 한 일을 한국어로`
- 화면과 서버를 같이 고치면 저장소마다 PR 을 만들고 본문에 서로 링크합니다. API 필드, 경로는 두 저장소가 따로 배포되므로 바로 지우거나 이름을 바꾸지 않습니다.

## CI / 배포

| 워크플로 | 시점 | 내용 |
|----------|------|------|
| `ci.yml` | PR (`dev`, `main` 대상) | **Gate**: main PR 은 dev 에서만, `.env` 커밋 검사 · **Web**: `npm ci` + `npm run build` |
| `deploy/server-deploy.sh dev` | 서버 cron (`dev` 새 커밋) | 개발 서버 배포 |
| `deploy/server-deploy.sh prod` | 서버 cron (`main` 새 커밋 + CI 성공) | 운영 서버 배포. 되돌리기는 `rollback` 인자 |
| `android-release.yml`, `ios-release.yml` | 수동 실행 | 스토어 제출용 앱 빌드 |
| `ios-test-build.yml` | dev 에서 iOS 파일 변경 | 서명 없는 테스트 IPA |

`dev` push 는 개발 서버, `main` push 는 운영 서버에 바로 배포되므로 PR 의 CI 가 배포 전 유일한 검사입니다. `main` 브랜치 보호에서 `Gate`, `Web` 을 필수 체크로 걸어 두세요.
