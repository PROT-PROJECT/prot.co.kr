import axiosInstance from "@/lib/util/axiosInstance";

// PT 건강정보 (회원 동의, 지정 트레이너 기록)
const ptHealthApi = {
    consents: () => axiosInstance.get("/api/health-consents"),
    answer: (ptTicketId, isAgreed) => axiosInstance.patch(`/api/pt-tickets/${ptTicketId}/health-consent`, {is_agreed: isAgreed}),
    records: (centerUserId) => axiosInstance.get(`/api/trainer/center-users/${centerUserId}/health-records`, {skipErrorPage: true, skipAlert: true}),
    save: (ptTicketId, record) => axiosInstance.put(`/api/trainer/pt-tickets/${ptTicketId}/health-record`, record),
};

export default ptHealthApi;
