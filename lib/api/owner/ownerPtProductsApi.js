import axiosInstance from "@/lib/util/axiosInstance";

const ownerPtProductsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/pt-products", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/pt-products", params, config);
    },

    update(productId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/pt-products/${productId}`, params, config);
    },
};
export default ownerPtProductsApi;
