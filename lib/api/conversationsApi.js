import axiosInstance from "@/lib/util/axiosInstance";

// 메시지 대화 목록과 대화 (12)
const conversationsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/conversations", {...config, params: params});
    },

    // 트레이너와의 대화를 연다 (있으면 그 대화). 트레이너 화면 아래 메시지 버튼과 신청내역 반려 카드 [문의하기] 가 부른다 (useOpenUserConversation)
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/conversations", params, config);
    },

    // 읽지 않은 메시지가 있는 대화 수 (홈 메시지 아이콘의 빨간 점)
    unreadCount(config = {}) {
        return axiosInstance.get("/api/conversations/unread-count", config);
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/conversations/" + id, {...config, params: params});
    },

    read(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/conversations/" + id + "/read", params, config);
    },

    messages(id, params = {}, config = {}) {
        return axiosInstance.get("/api/conversations/" + id + "/messages", {...config, params: params});
    },

    storeMessage(id, params = {}, config = {}) {
        return axiosInstance.post("/api/conversations/" + id + "/messages", params, config);
    },

    // 대화 신고 (reason)
    report(id, params = {}, config = {}) {
        return axiosInstance.post("/api/conversations/" + id + "/reports", params, config);
    },

    // 내가 넣은 신고 (최근 순)
    myReports(config = {}) {
        return axiosInstance.get("/api/conversation-reports", config);
    },

    // 조치 결과를 안내받은 신고의 이의제기 (reason). 안내 후 7일 안에 한 번
    appealReport(reportId, params = {}, config = {}) {
        return axiosInstance.post(`/api/conversation-reports/${reportId}/appeal`, params, config);
    },
}
export default conversationsApi;
