import axiosInstance from "@/lib/util/axiosInstance";

const contactVerificationsApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/contact-verifications", params, config);
    },

    verify(params = {}, config = {}) {
        return axiosInstance.post("/api/contact-verifications/verify", params, config);
    },
}
export default contactVerificationsApi;
