import axiosInstance from "@/lib/util/axiosInstance";

const ownerCenterHoursApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-hours", {...config, params: params});
    },

    update(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center-hours", params, config);
    },
}
export default ownerCenterHoursApi;
