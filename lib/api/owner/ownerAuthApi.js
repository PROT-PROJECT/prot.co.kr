import axiosInstance from "@/lib/util/axiosInstance";

// 대표 센터 가입, 로그인, 비밀번호 찾기, 로그아웃, 내 정보 (01). 대표는 회원, 트레이너와 다른 계정(백엔드 Owner 모델, owner 가드)이다. 대표자 휴대폰 인증은 ownerContactVerificationsApi
const ownerAuthApi = {
    // 센터 가입 1단계 사업자 등록 상태 확인 (business_number)
    verifyBusinessNumber(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/business-numbers/verify", params, config);
    },

    // 센터 가입 (1단계 center_name, business_number, contact, address 와 2단계 name, email, password, password_confirmation, agrees). 응답의 owner, token 으로 로그인한다
    signUp(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/sign-up", params, config);
    },

    // 로그인 (code, password, keep_login). 응답은 owner, token
    signIn(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/sign-in", params, config);
    },

    // 비밀번호 찾기 (code, contact, password, password_confirmation). 대표자 휴대폰 인증을 마친 뒤 부른다
    resetPassword(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/password-reset", params, config);
    },

    // 헬스장 코드 찾기 (contact). 대표자 휴대폰 인증을 마친 뒤 부른다. 응답은 centers: [{name, code}]
    findCode(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/find-code", params, config);
    },

    logout(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/logout", params, config);
    },

    // 내 정보와 지금 센터 (useAuth('owner') 의 refreshUser 가 쓴다)
    me(config = {}) {
        return axiosInstance.get("/api/owner/owners/me", config);
    },
}
export default ownerAuthApi;
