import axiosInstance from "@/lib/util/axiosInstance";

const ptTicketsApi = {
    current(params = {}, config = {}) {
        return axiosInstance.get("/api/pt-tickets/current", {...config, params: params});
    },
}
export default ptTicketsApi;
