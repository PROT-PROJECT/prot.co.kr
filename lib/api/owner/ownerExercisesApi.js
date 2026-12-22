import axiosInstance from "@/lib/util/axiosInstance";

// 대표 웹 설정 보유 기구 탭의 운동 표 (09, 정해야할것 09-A). 관리자가 등록한 운동 라이브러리 전체에 지금 센터의 보유 여부(is_owned)가 붙는다
const ownerExercisesApi = {
    // ownership(owned, not_owned. 전체는 보내지 않는다), part, word, page. counts 에 탭 숫자(total, owned)가 온다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/exercises", {...config, params: params});
    },
};
export default ownerExercisesApi;
