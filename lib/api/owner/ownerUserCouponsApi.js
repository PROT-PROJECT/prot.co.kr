import axiosInstance from "@/lib/util/axiosInstance";

const ownerUserCouponsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/user-coupons", {...config, params: params});
    },

    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/user-coupons/summary", {...config, params: params});
    },

    revoke(userCouponId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/user-coupons/${userCouponId}/revoke`, params, config);
    },
};
export default ownerUserCouponsApi;
