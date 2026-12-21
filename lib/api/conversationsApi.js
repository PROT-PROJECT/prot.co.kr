import axiosInstance from "@/lib/util/axiosInstance";

const conversationsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/conversations", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/conversations", params, config);
    },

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

    report(id, params = {}, config = {}) {
        return axiosInstance.post("/api/conversations/" + id + "/reports", params, config);
    },
}
export default conversationsApi;
