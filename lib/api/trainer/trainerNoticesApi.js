import axiosInstance from "@/lib/util/axiosInstance";

const trainerNoticesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/notices", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/notices/" + id, {...config, params: params});
    },

    view(id, config = {}) {
        return axiosInstance.post("/api/trainer/notices/" + id + "/view", {}, config);
    },
}
export default trainerNoticesApi;
