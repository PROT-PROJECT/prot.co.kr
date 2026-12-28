import axiosInstance from "@/lib/util/axiosInstance";

// 내 약관·동의 관리: 로그인한 계정의 동의 내역
const consentRecordsApi = {
    index: () => axiosInstance.get("/api/consent-records"),
    trainerIndex: () => axiosInstance.get("/api/trainer/consent-records"),
};

export default consentRecordsApi;
