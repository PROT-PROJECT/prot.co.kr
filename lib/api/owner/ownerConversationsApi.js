import axiosInstance from "@/lib/util/axiosInstance";

// 대표 웹 메시지 패널 (12). 지금 센터의 회원(OWNER_USER), 트레이너(OWNER_TRAINER)와의 대화다. 대표에게는 대화 목록과 읽음 API 가 없다
const ownerConversationsApi = {
    // 대화 열기 (center_user_id 또는 trainer_id). 있으면 그 대화를 준다. 앱과 이어지지 않은 회원은 서버 문구로 거절한다
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/conversations", params, config);
    },

    // 메시지 목록 (page). 최신순 페이지로 온다
    messages(conversationId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/conversations/${conversationId}/messages`, {...config, params: params});
    },

    // 메시지 보내기 (type TEXT 와 body, FILE 과 attachment_file)
    storeMessage(conversationId, params = {}, config = {}) {
        return axiosInstance.post(`/api/owner/conversations/${conversationId}/messages`, params, config);
    },
}
export default ownerConversationsApi;
