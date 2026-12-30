import axiosInstance from "@/lib/util/axiosInstance";

// 관리자 로그인과 내 정보. 관리자는 회원과 다른 계정(백엔드 Admin 모델, admin 가드)이라 회원 로그인으로는 로그인할 수 없다
const adminAuthApi = {
    // 로그인
    login(params = {}) {
        return axiosInstance.post("/api/admin/login", params);
    },

    // 비밀번호 찾기: 메일로 인증번호 받기, 새 비밀번호 저장
    sendPasswordResetCode(params = {}, config = {}) {
        return axiosInstance.post("/api/admin/password-reset/code", params, config);
    },

    resetPassword(params = {}, config = {}) {
        return axiosInstance.post("/api/admin/password-reset", params, config);
    },

    // 내 정보 (useAuth('admin') 의 refreshUser 가 쓴다)
    me(config = {}) {
        return axiosInstance.get("/api/admin/admins/me", config);
    },
}
export default adminAuthApi;
