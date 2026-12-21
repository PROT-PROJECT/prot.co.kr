import axiosInstance from "@/lib/util/axiosInstance";

const ownerPaymentsApi = {
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/payments/summary", {...config, params: params});
    },

    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/payments", {...config, params: params});
    },

    show(paymentId, config = {}) {
        return axiosInstance.get(`/api/owner/payments/${paymentId}`, config);
    },

    receipt(paymentId, config = {}) {
        return axiosInstance.get(`/api/owner/payments/${paymentId}/receipt`, config);
    },

    refund(paymentId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/payments/${paymentId}/refund`, params, config);
    },
}
export default ownerPaymentsApi;
