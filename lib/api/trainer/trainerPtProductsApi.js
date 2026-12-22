import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 PT 상품 관리 (10). 지금 센터의 내 상품만 다룬다 (지금 센터가 없으면 서버가 거절한다)
const trainerPtProductsApi = {
    // 내 상품 전체 (숨긴 상품 포함, 순서대로). 페이지 없이 모두 온다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/pt-products", {...config, params: params});
    },

    // 상품 등록 (name, subtitle, lesson_count, lesson_minutes, price, valid_months). 노출은 켜진 채로 목록 맨 아래에 온다
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/pt-products", params, config);
    },

    // 상품 수정 (등록과 같은 값). 노출과 순서는 바뀌지 않는다
    update(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/pt-products/" + id, params, config);
    },

    // 노출 스위치 (is_visible 0, 1). 숨긴 상품은 회원앱 예약 상품 목록에서만 빠진다
    updateVisibility(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/pt-products/" + id + "/visibility", params, config);
    },

    // 상품 삭제. 만든 이용권이 있어도 지운다 (이용권은 산 때의 값을 가진다)
    destroy(id, config = {}) {
        return axiosInstance.delete("/api/trainer/pt-products/" + id, config);
    },
}
export default trainerPtProductsApi;
