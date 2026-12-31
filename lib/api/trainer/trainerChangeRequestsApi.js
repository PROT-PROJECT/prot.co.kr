import axiosInstance from "@/lib/util/axiosInstance";

// 회원의 확정 수업 시간 변경 요청. 지금 센터가 없으면 서버가 거절한다
const trainerChangeRequestsApi = {
    index(config = {}) {
        return axiosInstance.get("/api/trainer/change-requests", config);
    },

    approve(id, config = {}) {
        return axiosInstance.post(`/api/trainer/change-requests/${id}/approve`, {}, config);
    },

    reject(id, config = {}) {
        return axiosInstance.post(`/api/trainer/change-requests/${id}/reject`, {}, config);
    },
}
export default trainerChangeRequestsApi;
