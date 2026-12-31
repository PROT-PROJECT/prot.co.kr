import axiosInstance from "@/lib/util/axiosInstance";

const ownerUserCouponsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/user-coupons", {...config, params: params});
    },

    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/user-coupons/summary", {...config, params: params});
    },

    // 직원이 회원 앱의 쿠폰 번호를 확인하고 사용 처리한다
    use(userCouponId, config = {}) {
        return axiosInstance.patch(`/api/owner/user-coupons/${userCouponId}/use`, {}, config);
    },

    revoke(userCouponId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/user-coupons/${userCouponId}/revoke`, params, config);
    },
};
export default ownerUserCouponsApi;
