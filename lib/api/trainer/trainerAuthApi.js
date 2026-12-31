import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 가입, 로그인, 로그아웃, 내 정보, 탈퇴 (01, 16). 트레이너는 회원과 다른 계정(백엔드 Trainer 모델, trainer 가드)이다. 휴대폰 인증은 trainerContactVerificationsApi
const trainerAuthApi = {
    // 가입 (name, gender, contact, agrees). 응답의 trainer, token 으로 로그인한다
    signUp(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/sign-up", params, config);
    },

    // 로그인 (contact). 응답 result 가 signed_in 이면 trainer, token 이 같이 온다
    signIn(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/sign-in", params, config);
    },

    // 카카오, Apple 로그인 (code, redirect_uri, Apple 은 nonce, name). result 가 signed_in 이면 trainer, token, 이은 계정이 없으면 link_required 와 link_ticket
    socialSignIn(provider, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/social/${provider}`, params, config);
    },

    // 로그인한 트레이너에 간편 로그인을 잇는다 (link_ticket)
    socialLink(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/social/link", params, config);
    },

    // 토큰 재발급. 지금 토큰으로 새 30일 토큰을 받는다 (AppTokenRenewal). 응답은 token
    renewToken(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/renew-token", params, config);
    },

    logout(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/logout", params, config);
    },

    // 내 정보와 지금 센터 (useAuth('trainer') 의 refreshUser 가 쓴다)
    me(config = {}) {
        return axiosInstance.get("/api/trainer/trainers/me", config);
    },

    // 위치기반서비스 이용약관 동의 (useLocationAgreement). 받는 값이 없고 응답은 내 정보다
    agreeLocation(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/trainers/me/location-agreement", params, config);
    },
    withdrawLocation() {
        return axiosInstance.delete("/api/trainer/trainers/me/location-agreement");
    },

    // 탈퇴한 지 7일 안인 계정 복구 (contact). 로그인처럼 trainer, token 을 준다
    restore(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/sign-in/restore", params, config);
    },

    // 탈퇴 (트레이너 마이의 트레이너 탈퇴). withdraw_reason 은 고르지 않으면 null 이고 요청에 쓴 토큰을 서버가 무효화한다
    withdraw(params = {}, config = {}) {
        return axiosInstance.delete("/api/trainer/trainers", {...config, params: params});
    },
}
export default trainerAuthApi;
