import axiosInstance from "@/lib/util/axiosInstance";

const trainerAuthApi = {
    signUp(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/sign-up", params, config);
    },

    signIn(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/sign-in", params, config);
    },

    renewToken(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/renew-token", params, config);
    },

    logout(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/logout", params, config);
    },

    me(config = {}) {
        return axiosInstance.get("/api/trainer/trainers/me", config);
    },

    agreeLocation(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/trainers/me/location-agreement", params, config);
    },

    withdraw(params = {}, config = {}) {
        return axiosInstance.delete("/api/trainer/trainers", {...config, params: params});
    },
}
export default trainerAuthApi;
