import axiosInstance from "@/lib/util/axiosInstance";

const ownerContactVerificationsApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/contact-verifications", params, config);
    },

    verify(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/contact-verifications/verify", params, config);
    },
}
export default ownerContactVerificationsApi;
