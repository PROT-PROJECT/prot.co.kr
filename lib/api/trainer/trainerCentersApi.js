import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 근무 센터 (02). 헬스장 관리, 헬스장 추가(검색에서 고른 센터의 코드 입력), 프로필 편집 소속센터 시트
const trainerCentersApi = {
    // 근무 중인 센터 목록 (center-trainers 행과 center)
    centerTrainers(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/center-trainers", {...config, params: params});
    },

    // 근무 센터 더하기 (헬스장 코드 code, 검색에서 고른 센터 center_id. 코드가 그 센터 코드일 때만 더한다). 지금 센터가 비어 있으면 그 센터가 지금 센터가 된다
    storeCenterTrainer(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/center-trainers", params, config);
    },

    // 근무 센터 빼기. 지금 센터였으면 서버가 지금 센터를 다른 근무 센터로 바꾸거나 비운다
    destroyCenterTrainer(centerTrainerId, config = {}) {
        return axiosInstance.delete("/api/trainer/center-trainers/" + centerTrainerId, config);
    },

    // 지금 센터 바꾸기. 응답은 바뀐 트레이너 내 정보다
    select(centerId, config = {}) {
        return axiosInstance.patch("/api/trainer/centers/" + centerId + "/select", {}, config);
    },
}
export default trainerCentersApi;
