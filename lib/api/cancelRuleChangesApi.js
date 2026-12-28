import axiosInstance from "@/lib/util/axiosInstance";

// 기존 이용권 취소 규정 변경 동의
const cancelRuleChangesApi = {
    index: () => axiosInstance.get("/api/cancel-rule-changes", {skipErrorPage: true, skipAlert: true}),
    answer: (ptTicketId, isAgreed) => axiosInstance.patch(`/api/pt-tickets/${ptTicketId}/cancel-rule-change`, {is_agreed: isAgreed}),
};

export default cancelRuleChangesApi;
