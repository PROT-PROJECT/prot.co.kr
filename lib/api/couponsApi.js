import axiosInstance from "@/lib/util/axiosInstance";

const couponsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/coupons", {...config, params: params});
    },

    exchange(id, params = {}, config = {}) {
        return axiosInstance.post("/api/coupons/" + id + "/exchange", params, config);
    },
}
export default couponsApi;
