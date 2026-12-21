import axiosInstance from "@/lib/util/axiosInstance";

const ownerMembershipProductsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/membership-products", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/membership-products", params, config);
    },

    update(productId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/membership-products/${productId}`, params, config);
    },

    updateVisibility(productId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/membership-products/${productId}/visibility`, params, config);
    },

    destroy(productId, params = {}, config = {}) {
        return axiosInstance.delete(`/api/owner/membership-products/${productId}`, {...config, params: params});
    },
};
export default ownerMembershipProductsApi;
