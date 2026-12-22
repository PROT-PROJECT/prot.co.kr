import axiosInstance from "@/lib/util/axiosInstance";

// 메시지 차단과 채팅설정의 차단 목록 (12)
const blocksApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/blocks", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/blocks", params, config);
    },

    destroy(id, params = {}, config = {}) {
        return axiosInstance.delete("/api/blocks/" + id, {...config, params: params});
    },
}
export default blocksApi;
