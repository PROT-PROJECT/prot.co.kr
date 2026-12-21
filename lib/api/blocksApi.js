import axiosInstance from "@/lib/util/axiosInstance";

const blocksApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/blocks", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/blocks", params, config);
    },

    destroy(id, params = {}, config = {}) {
        return axiosInstance.delete("/api/blocks/" + id, {...config, params: params});
    },
}
export default blocksApi;
