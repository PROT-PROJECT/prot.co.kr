import axiosInstance from "@/lib/util/axiosInstance";

// 회원 가입, 로그인, 계정 복구, 로그아웃 (01). 휴대폰 인증은 contactVerificationsApi
const authApi = {
    // 회원가입 (name, contact, agrees). 응답의 user, token 으로 로그인한다
    signUp(params = {}, config = {}) {
        return axiosInstance.post("/api/sign-up", params, config);
    },

    // 로그인 (contact). 응답 result 가 signed_in 이면 user, token 이 같이 온다
    signIn(params = {}, config = {}) {
        return axiosInstance.post("/api/sign-in", params, config);
    },

    // 탈퇴 7일 안의 계정 복구 (contact)
    restore(params = {}, config = {}) {
        return axiosInstance.post("/api/sign-in/restore", params, config);
    },

    // 토큰 재발급. 지금 토큰으로 새 30일 토큰을 받는다 (AppTokenRenewal). 응답은 token
    renewToken(params = {}, config = {}) {
        return axiosInstance.post("/api/renew-token", params, config);
    },

    logout(params = {}, config = {}) {
        return axiosInstance.post("/api/logout", params, config);
    },
}
export default authApi;
