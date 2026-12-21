import axiosInstance from "@/lib/util/axiosInstance";

const ownerCouponsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/coupons", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/coupons", params, config);
    },

    update(couponId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/coupons/${couponId}`, params, config);
    },

    updateVisibility(couponId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/coupons/${couponId}/visibility`, params, config);
    },

    destroy(couponId, config = {}) {
        return axiosInstance.delete(`/api/owner/coupons/${couponId}`, config);
    },
};
export default ownerCouponsApi;
