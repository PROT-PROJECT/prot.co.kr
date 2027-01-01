import axiosInstance from "@/lib/util/axiosInstance";

// 센터 공통 PT 상품 (담당 트레이너 없는 센터 상품). 판매와 회원앱 선택은 아직 없고 상품 관리만 한다
const path = "/api/owner/center-pt-products";

const ownerCenterPtProductsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get(path, {...config, params: params});
    },

    // name, valid_months, lesson_count, unit_price, lesson_minutes, (event_enabled, event_started_on, event_ended_on, bonus_count)
    store(params = {}, config = {}) {
        return axiosInstance.post(path, params, config);
    },

    // store 와 같은 본문. event_enabled 를 안 보내면 이벤트는 그대로, 0 이면 지운다
    update(productId, params = {}, config = {}) {
        return axiosInstance.patch(`${path}/${productId}`, params, config);
    },

    updateVisibility(productId, params = {}, config = {}) {
        return axiosInstance.patch(`${path}/${productId}/visibility`, params, config);
    },

    // 진행 중 이벤트는 어제까지로 줄이고, 예정 이벤트는 지운다
    endEvent(productId, config = {}) {
        return axiosInstance.post(`${path}/${productId}/end-event`, {}, config);
    },

    destroy(productId, config = {}) {
        return axiosInstance.delete(`${path}/${productId}`, config);
    },
};
export default ownerCenterPtProductsApi;
