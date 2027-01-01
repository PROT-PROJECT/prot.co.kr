import axiosInstance from "@/lib/util/axiosInstance";

// 서버에 아직 없는 경로(404)는 화면마다 다르게 다뤄서 axios 의 오류 화면으로 보내지 않는다
const optionalRead = {skipErrorPage: true, skipAlert: true};
const optionalWrite = {skipNotFoundPage: true};

// 내 약관·동의 관리: 로그인한 계정의 동의 내역, 약관 개정 재동의, 회원의 지점별 동의 철회
const consentRecordsApi = {
    index: () => axiosInstance.get("/api/consent-records"),
    trainerIndex: () => axiosInstance.get("/api/trainer/consent-records"),
    pending: () => axiosInstance.get("/api/consent-records/pending", optionalRead),
    trainerPending: () => axiosInstance.get("/api/trainer/consent-records/pending", optionalRead),
    // documents, center_id(지점 제공 동의는 지점마다 따로)
    reagree: (params) => axiosInstance.post("/api/consent-records/reagree", params, optionalWrite),
    trainerReagree: (params) => axiosInstance.post("/api/trainer/consent-records/reagree", params, optionalWrite),
    // 트레이너의 지점 동의 철회는 그 지점 퇴사로 처리된다
    trainerWithdraw: (centerId) => axiosInstance.post(`/api/trainer/centers/${centerId}/withdraw-consent`, {}, optionalWrite),
    // 대표 (Spring 에만 있다)
    ownerIndex: () => axiosInstance.get("/api/owner/consent-records", optionalRead),
    ownerPending: () => axiosInstance.get("/api/owner/consent-records/pending", optionalRead),
    ownerReagree: (params) => axiosInstance.post("/api/owner/consent-records/reagree", params, optionalWrite),
    withdraw: (centerId) => axiosInstance.post(`/api/center-users/${centerId}/withdraw-consent`, {}, optionalWrite),
};

export default consentRecordsApi;
