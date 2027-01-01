import axiosInstance from "@/lib/util/axiosInstance";

// 회원 계약서 전자서명. Spring 에만 있어 아직 옮기지 않은 서버에서는 404 다. 조회는 알림창이나 오류 화면 없이 실패한다
const quiet = {skipAlert: true, skipErrorPage: true};

const contractsApi = {
    mine() {
        return axiosInstance.get("/api/member-contracts", quiet);
    },
    show(id) {
        return axiosInstance.get(`/api/member-contracts/${id}`, quiet);
    },
    sign(id, params) {
        return axiosInstance.post(`/api/member-contracts/${id}/sign`, params);
    },

    ownerIndex(centerUserId) {
        return axiosInstance.get("/api/owner/member-contracts", {...quiet, params: {center_user_id: centerUserId}});
    },
    ownerShow(id) {
        return axiosInstance.get(`/api/owner/member-contracts/${id}`, quiet);
    },
    ownerSign(id, params) {
        return axiosInstance.post(`/api/owner/member-contracts/${id}/sign`, params);
    },

    productShow(type, productId) {
        return axiosInstance.get("/api/owner/product-contracts", {...quiet, params: {product_type: type, product_id: productId}});
    },
    productStore(params) {
        return axiosInstance.post("/api/owner/product-contracts", params);
    },

    templates() {
        return axiosInstance.get("/api/admin/contract-templates", quiet);
    },
    templateStore(params) {
        return axiosInstance.post("/api/admin/contract-templates", params);
    },
}
export default contractsApi;
