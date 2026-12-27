import axiosInstance from "@/lib/util/axiosInstance";

// 대표 설정 헬스장 상품의 정기 회원권 카드 (04). 지금 센터 상품 전체를 페이지 없이 받는다 (숨긴 상품 포함)
const ownerMembershipProductsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/membership-products", {...config, params: params});
    },

    // 추가 (name, months, price). 순서는 맨 아래, 노출은 켜진 채로 생긴다
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/membership-products", params, config);
    },

    // 휴회 조건 (is_allowed, count, max_days, total_days. null 은 제한 없음)
    updatePauseRule(productId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/membership-products/${productId}/pause-rule`, params, config);
    },

    update(productId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/membership-products/${productId}`, params, config);
    },

    // 노출 스위치 (is_visible). 뒤집지 않고 바뀐 값을 보낸다
    updateVisibility(productId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/membership-products/${productId}/visibility`, params, config);
    },

    destroy(productId, params = {}, config = {}) {
        return axiosInstance.delete(`/api/owner/membership-products/${productId}`, {...config, params: params});
    },
};
export default ownerMembershipProductsApi;
