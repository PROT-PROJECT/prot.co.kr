import axiosInstance from "@/lib/util/axiosInstance";

// 관리자 로그인과 내 정보. 관리자는 회원과 다른 계정(백엔드 Admin 모델, admin 가드)이라 회원 로그인으로는 로그인할 수 없다
const adminAuthApi = {
    // 로그인
    login(params = {}) {
        return axiosInstance.post("/api/admin/login", params);
    },

    // 내 정보 (useAuth('admin') 의 refreshUser 가 쓴다)
    me(config = {}) {
        return axiosInstance.get("/api/admin/admins/me", config);
    },
}
export default adminAuthApi;
