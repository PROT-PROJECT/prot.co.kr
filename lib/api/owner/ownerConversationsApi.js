import axiosInstance from "@/lib/util/axiosInstance";

const ownerConversationsApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/conversations", params, config);
    },

    messages(conversationId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/conversations/${conversationId}/messages`, {...config, params: params});
    },

    storeMessage(conversationId, params = {}, config = {}) {
        return axiosInstance.post(`/api/owner/conversations/${conversationId}/messages`, params, config);
    },
}
export default ownerConversationsApi;
