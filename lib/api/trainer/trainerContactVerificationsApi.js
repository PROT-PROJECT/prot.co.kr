import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너앱 휴대폰 인증번호 (01). 같은 번호의 회원앱 인증과 섞이지 않게 경로가 따로 있다
const trainerContactVerificationsApi = {
    // 인증번호 보내기 (contact)
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/contact-verifications", params, config);
    },

    // 인증번호 확인 (contact, code)
    verify(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/contact-verifications/verify", params, config);
    },
}
export default trainerContactVerificationsApi;
