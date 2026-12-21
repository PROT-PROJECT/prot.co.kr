import axiosInstance from "@/lib/util/axiosInstance";

const noticesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/notices", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/notices/" + id, {...config, params: params});
    },

    view(id, config = {}) {
        return axiosInstance.post("/api/notices/" + id + "/view", {}, config);
    },
}
export default noticesApi;
