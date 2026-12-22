import axiosInstance from "@/lib/util/axiosInstance";

// 지금 센터의 PT 이용권 (04)
const ptTicketsApi = {
    current(params = {}, config = {}) {
        return axiosInstance.get("/api/pt-tickets/current", {...config, params: params});
    },
}
export default ptTicketsApi;
