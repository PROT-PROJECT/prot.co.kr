import axiosInstance from "@/lib/util/axiosInstance";

const ownerSubscriptionApi = {
    show(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/subscription", {...config, params: params});
    },

    registerCard(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/subscription/card", params, config);
    },

    pay(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/subscription/pay", params, config);
    },

    cancel(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/subscription/cancel", params, config);
    },

    undoCancel(params = {}, config = {}) {
        return axiosInstance.delete("/api/owner/subscription/cancel", {...config, params: params});
    },

    payments(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/subscription/payments", {...config, params: params});
    },
}
export default ownerSubscriptionApi;
