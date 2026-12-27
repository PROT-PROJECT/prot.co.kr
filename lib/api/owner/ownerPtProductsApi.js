import axiosInstance from "@/lib/util/axiosInstance";

// 대표 설정 헬스장 상품의 등록된 PT 상품 카드 (10). 지금 센터 상품 전체를 트레이너 구분 없이 페이지 없이 받는다 (트레이너가 숨긴 상품 포함)
// 대표 화면에는 노출, 삭제가 없어 그 API 가 없다 (트레이너가 한다)
const ownerPtProductsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/pt-products", {...config, params: params});
    },

    // 추가 (name, lesson_count, price, valid_months, trainer_id). 담당 트레이너는 이 헬스장 트레이너여야 한다
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/pt-products", params, config);
    },

    // 휴회 조건 (is_allowed, count, max_days, total_days. null 은 제한 없음)
    updatePauseRule(productId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/pt-products/${productId}/pause-rule`, params, config);
    },

    update(productId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/pt-products/${productId}`, params, config);
    },
};
export default ownerPtProductsApi;
