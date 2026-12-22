// 환경 판별 — 백엔드 app/Utils/Environment.php 와 같은 기준의 미러 (판별 마커 수정 시 양쪽 동시 반영)
// next.config.mjs 등 노드 ESM 로더에서 상대경로로 임포트할 수 있게 alias(@/)·외부 의존성 없이 유지할 것 (utils.js 는 패키지 임포트가 있어 여기 두지 못함)
// NEXT_PUBLIC_ 값은 클라이언트 번들에 빌드 시 인라인되므로 서버/클라이언트 컴포넌트 어디서든 사용 가능
const current = () => process.env.NEXT_PUBLIC_API_URL || '';

export const isLocal = () => ['127.0.0.1', 'localhost'].some(marker => current().includes(marker));
