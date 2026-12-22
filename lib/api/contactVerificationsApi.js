import axiosInstance from "@/lib/util/axiosInstance";

// 회원앱 휴대폰 인증번호 (01). 트레이너앱, 대표 웹은 경로가 따로 있다
const contactVerificationsApi = {
    // 인증번호 보내기 (contact)
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/contact-verifications", params, config);
    },

    // 인증번호 확인 (contact, code)
    verify(params = {}, config = {}) {
        return axiosInstance.post("/api/contact-verifications/verify", params, config);
    },
}
export default contactVerificationsApi;
