import axiosInstance from "@/lib/util/axiosInstance";

const ownerAuthApi = {
    verifyBusinessNumber(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/business-numbers/verify", params, config);
    },

    signUp(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/sign-up", params, config);
    },

    signIn(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/sign-in", params, config);
    },

    resetPassword(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/password-reset", params, config);
    },

    logout(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/logout", params, config);
    },

    me(config = {}) {
        return axiosInstance.get("/api/owner/owners/me", config);
    },
}
export default ownerAuthApi;
