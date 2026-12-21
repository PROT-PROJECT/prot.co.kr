import axiosInstance from "@/lib/util/axiosInstance";

const centerUsersApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/center-users", params, config);
    },
}
export default centerUsersApi;
