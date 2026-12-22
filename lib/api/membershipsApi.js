import axiosInstance from "@/lib/util/axiosInstance";

// 지금 센터의 회원권 (04)
const membershipsApi = {
    current(params = {}, config = {}) {
        return axiosInstance.get("/api/memberships/current", {...config, params: params});
    },
}
export default membershipsApi;
