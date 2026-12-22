import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너가 담당 회원에게 쓰는 루틴, 화면 이름 회원 일지 (09). 담당 회원이 아니거나 지금 센터가 없으면 서버가 거절한다
const trainerRoutinesApi = {
    // 회원 루틴 목록 (center_user_id, is_draft, page). 임시저장도 나오고, 수업 루틴 선택은 is_draft 0 으로 저장한 일지만 고른다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/routines", {...config, params: params});
    },

    // 일지 하나 (구성 운동, 세트까지). 회원 일지 작성의 수정하기가 채운다
    show(routineId, config = {}) {
        return axiosInstance.get(`/api/trainer/routines/${routineId}`, config);
    },

    // 새 일지 저장하기(is_draft 0), 처음 임시저장(is_draft 1). center_user_id, title, body_part, difficulty, target_minutes, routine_exercises
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/routines", params, config);
    },

    // 일지 고치기. 저장된 운동, 세트는 id 를 같이 보내고 빠진 행은 지운다. 저장한 일지를 임시저장으로 되돌릴 수 없다
    update(routineId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/routines/${routineId}`, params, config);
    },
}
export default trainerRoutinesApi;
