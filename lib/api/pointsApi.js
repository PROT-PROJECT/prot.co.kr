import axiosInstance from "@/lib/util/axiosInstance";

const pointsApi = {
    show(params = {}, config = {}) {
        return axiosInstance.get("/api/points", {...config, params: params});
    },

    histories(params = {}, config = {}) {
        return axiosInstance.get("/api/points/histories", {...config, params: params});
    },
}
export default pointsApi;
