import axiosInstance from "@/lib/util/axiosInstance";

const authApi = {
    signUp(params = {}, config = {}) {
        return axiosInstance.post("/api/sign-up", params, config);
    },

    signIn(params = {}, config = {}) {
        return axiosInstance.post("/api/sign-in", params, config);
    },

    restore(params = {}, config = {}) {
        return axiosInstance.post("/api/sign-in/restore", params, config);
    },

    renewToken(params = {}, config = {}) {
        return axiosInstance.post("/api/renew-token", params, config);
    },

    logout(params = {}, config = {}) {
        return axiosInstance.post("/api/logout", params, config);
    },
}
export default authApi;
