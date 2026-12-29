import axiosInstance from "@/lib/util/axiosInstance";

// 같은 사업자 안의 지점 대표 이관. 지금 대표가 새 대표의 이메일로 요청하고 새 대표가 확인한다
const ownerCenterTransfersApi = {
    // 내가 보냈거나 받은 요청
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-transfers", {...config, params: params});
    },

    // 지금 지점의 이관 요청 (email, center_id)
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/center-transfers", params, config);
    },

    accept(id, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/center-transfers/${id}/accept`, params, config);
    },

    // 보낸 대표의 취소, 받은 대표의 거절
    close(id, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/center-transfers/${id}/close`, params, config);
    },
}
export default ownerCenterTransfersApi;
