import axiosInstance from "@/lib/util/axiosInstance";

const userCouponsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/user-coupons", {...config, params: params});
    },

    forPayment(params = {}, config = {}) {
        return axiosInstance.get("/api/user-coupons/for-payment", {...config, params: params});
    },
}
export default userCouponsApi;
