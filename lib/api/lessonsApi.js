import axiosInstance from "@/lib/util/axiosInstance";

const lessonsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/lessons", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/lessons/" + id, {...config, params: params});
    },

    linkPreview(id, config = {}) {
        return axiosInstance.get("/api/lessons/" + id + "/link-preview", config);
    },

    satisfaction(id, config = {}) {
        return axiosInstance.get("/api/lessons/" + id + "/satisfaction", config);
    },

    updateSatisfaction(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/lessons/" + id + "/satisfaction", params, config);
    },
}
export default lessonsApi;
