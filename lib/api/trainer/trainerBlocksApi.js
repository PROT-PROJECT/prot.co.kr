import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 대화 머리줄의 회원 차단과 차단 해제 (12, 사용자 지시 12-02)
const trainerBlocksApi = {
    // 차단 목록 [{id, name, created_at}]
    index(config = {}) {
        return axiosInstance.get("/api/trainer/blocks", config);
    },

    // 회원 차단 (center_user_id: 대화 상대 명부 행)
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/blocks", params, config);
    },

    // 차단 해제 (대화 상세의 block_id)
    destroy(id, params = {}, config = {}) {
        return axiosInstance.delete("/api/trainer/blocks/" + id, {...config, params: params});
    },
}
export default trainerBlocksApi;
