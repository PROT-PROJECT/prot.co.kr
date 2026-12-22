import axiosInstance from "@/lib/util/axiosInstance";

// 기구 라이브러리 (09). 관리자가 등록한 운동 전체에 지금 센터의 보유 여부(is_owned)를 붙인다 (정해야할것 09-A)
const trainerLibraryExercisesApi = {
    // 기구 라이브러리 목록 (part, word, page). 보유하지 않은 운동이 먼저 오고 그 안은 관리자가 정한 순서다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/library-exercises", {...config, params: params});
    },
}
export default trainerLibraryExercisesApi;
