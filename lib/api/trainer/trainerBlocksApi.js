import axiosInstance from "@/lib/util/axiosInstance";

const trainerBlocksApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/blocks", params, config);
    },

    destroy(id, params = {}, config = {}) {
        return axiosInstance.delete("/api/trainer/blocks/" + id, {...config, params: params});
    },
}
export default trainerBlocksApi;
