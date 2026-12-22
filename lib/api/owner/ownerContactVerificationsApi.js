import axiosInstance from "@/lib/util/axiosInstance";

// 대표 웹 대표자 휴대폰 인증번호 (01. 센터 가입, 비밀번호 찾기). 같은 번호의 회원앱, 트레이너앱 인증과 섞이지 않게 경로가 따로 있다
const ownerContactVerificationsApi = {
    // 인증번호 보내기 (contact)
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/contact-verifications", params, config);
    },

    // 인증번호 확인 (contact, code)
    verify(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/contact-verifications/verify", params, config);
    },
}
export default ownerContactVerificationsApi;
