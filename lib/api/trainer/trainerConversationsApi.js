import axiosInstance from "@/lib/util/axiosInstance";

const trainerConversationsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/conversations", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/conversations", params, config);
    },

    show(conversationId, params = {}, config = {}) {
        return axiosInstance.get(`/api/trainer/conversations/${conversationId}`, {...config, params: params});
    },

    read(conversationId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/conversations/${conversationId}/read`, params, config);
    },

    messages(conversationId, params = {}, config = {}) {
        return axiosInstance.get(`/api/trainer/conversations/${conversationId}/messages`, {...config, params: params});
    },

    storeMessage(conversationId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/conversations/${conversationId}/messages`, params, config);
    },

    report(conversationId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/conversations/${conversationId}/reports`, params, config);
    },
}
export default trainerConversationsApi;
