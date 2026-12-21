import axiosInstance from "@/lib/util/axiosInstance";

const trainerPtProductsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/pt-products", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/pt-products", params, config);
    },

    update(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/pt-products/" + id, params, config);
    },

    updateVisibility(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/pt-products/" + id + "/visibility", params, config);
    },

    destroy(id, config = {}) {
        return axiosInstance.delete("/api/trainer/pt-products/" + id, config);
    },
}
export default trainerPtProductsApi;
