import axiosInstance from "@/lib/util/axiosInstance";
import store from "@/app/store";

const usersApi = {
    me(params = {}) {
        return axiosInstance.get("/api/users/me", params);
    },

    update(params = {}, config = {}) {
        return axiosInstance.patch("/api/users/me", params, config);
    },

    agreeLocation(params = {}, config = {}) {
        return axiosInstance.post("/api/users/me/location-agreement", params, config);
    },

    destroy(params = {}, config = {}) {
        return axiosInstance.delete("/api/users", {...config, params: params});
    }
}
export default usersApi;
