import axiosInstance from "@/lib/util/axiosInstance";

// 지금 센터의 보유 기구 넣기, 빼기 (대표 웹 설정 보유 기구 탭, 09, 정해야할것 09-A). 보유 기구는 트레이너앱 운동추가에 보이는 운동이다
const ownerCenterExercisesApi = {
    // 보유 기구에 넣는다 (exercise_ids)
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/center-exercises", params, config);
    },

    // 보유 기구의 수량(quantity 1~999)과 이 센터에서 보일 분류(part, 선택)를 바꾼다
    update(exerciseId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/center-exercises/${exerciseId}`, params, config);
    },

    // 보유 기구에서 뺀다 (exercise_ids)
    destroy(params = {}, config = {}) {
        return axiosInstance.delete("/api/owner/center-exercises", {...config, params: params});
    },
};
export default ownerCenterExercisesApi;
