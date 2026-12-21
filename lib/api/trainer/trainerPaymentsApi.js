import axiosInstance from "@/lib/util/axiosInstance";

const trainerPaymentsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/payments", {...config, params: params});
    },
}
export default trainerPaymentsApi;
