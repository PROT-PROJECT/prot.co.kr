import axiosInstance from "@/lib/util/axiosInstance";

const trainerContactVerificationsApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/contact-verifications", params, config);
    },

    verify(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/contact-verifications/verify", params, config);
    },
}
export default trainerContactVerificationsApi;
