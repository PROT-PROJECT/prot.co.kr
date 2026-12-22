import axiosInstance from "@/lib/util/axiosInstance";

// 지금 센터의 보유 기구 (09, 정해야할것 09-A)
const trainerCenterExercisesApi = {
    // 기구 라이브러리에서 고른 운동을 보유 기구에 더한다 (exercise_ids). 그 센터 트레이너가 모두 같이 쓰는 목록이다
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/center-exercises", params, config);
    },
}
export default trainerCenterExercisesApi;
