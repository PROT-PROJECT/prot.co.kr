import axiosInstance from "@/lib/util/axiosInstance";

const adminAuthApi = {
    login(params = {}) {
        return axiosInstance.post("/api/admin/login", params);
    },

    me(config = {}) {
        return axiosInstance.get("/api/admin/admins/me", config);
    },
}
export default adminAuthApi;
