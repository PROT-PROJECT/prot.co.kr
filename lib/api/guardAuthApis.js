import authApi from "@/lib/api/authApi";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";

// 회원앱, 트레이너앱 가드별 인증 API. 로그아웃 행(LogoutMenuButton)과 토큰 재발급(AppTokenRenewal)이 같이 쓴다
// 키는 가드 이름이다 ('api' 회원, 'trainer' 트레이너). 대표 웹, 관리자 웹에는 이 로그아웃 행과 토큰 재발급이 없어 넣지 않았다
export const GUARD_AUTH_API = {
    api: authApi,
    trainer: trainerAuthApi,
};
