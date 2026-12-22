import axiosInstance from "@/lib/util/axiosInstance";

// 운동추가 목록 (09). 관리자가 등록한 운동 라이브러리 가운데 지금 센터의 보유 기구다 (정해야할것 09-A)
const trainerExercisesApi = {
    // 운동추가 목록 (part, word, page). 관리자가 정한 순서다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/exercises", {...config, params: params});
    },
}
export default trainerExercisesApi;
