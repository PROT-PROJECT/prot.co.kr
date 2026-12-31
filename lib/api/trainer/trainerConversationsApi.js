import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 대화 (12). 회원과의 대화(USER_TRAINER)와 대표가 보낸 대화(OWNER_TRAINER)가 같이 나온다
const trainerConversationsApi = {
    // 대화 목록 (page). 메시지가 있는 대화가 최근 메시지순으로 오고, 읽지 않은 수(unread_count)와 마지막 메시지가 붙는다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/conversations", {...config, params: params});
    },

    // 지금 센터 회원과의 대화를 열거나 만든다 (center_user_id). 응답 id 로 대화 상세에 간다
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/conversations", params, config);
    },

    // 대화 하나 (상대 이름 등 머리줄 값)
    show(conversationId, params = {}, config = {}) {
        return axiosInstance.get(`/api/trainer/conversations/${conversationId}`, {...config, params: params});
    },

    // 대화를 읽음으로 바꾼다 (대화 상세를 열 때)
    read(conversationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/conversations/${conversationId}/read`, params, config);
    },

    // 메시지 목록 (page)
    messages(conversationId, params = {}, config = {}) {
        return axiosInstance.get(`/api/trainer/conversations/${conversationId}/messages`, {...config, params: params});
    },

    // 메시지 보내기 (type 과 글은 body, 사진은 photo_img, 파일은 attachment_file)
    storeMessage(conversationId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/conversations/${conversationId}/messages`, params, config);
    },

    // 대화 신고 (reason)
    // 내가 넣은 신고 (최근 순)
    myReports(config = {}) {
        return axiosInstance.get("/api/trainer/conversation-reports", config);
    },

    // 조치 결과를 안내받은 신고의 이의제기 (reason). 안내 후 7일 안에 한 번
    appealReport(reportId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/conversation-reports/${reportId}/appeal`, params, config);
    },

    report(conversationId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/conversations/${conversationId}/reports`, params, config);
    },
}
export default trainerConversationsApi;
