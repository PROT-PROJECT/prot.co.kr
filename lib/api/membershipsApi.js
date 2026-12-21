import axiosInstance from "@/lib/util/axiosInstance";

const membershipsApi = {
    current(params = {}, config = {}) {
        return axiosInstance.get("/api/memberships/current", {...config, params: params});
    },
}
export default membershipsApi;
