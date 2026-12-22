import axiosInstance from "@/lib/util/axiosInstance";

// 회원 운동 (09). 홈 [운동 시작]은 루틴 없이 운동 시간을 재고, 루틴을 시작하면 그 운동에 루틴이 붙는다. 세트 완료마다 기록하고 마지막 세트나 운동 기록 저장에서 운동이 끝난다
const workoutsApi = {
    // 운동 시작 (routine_id 를 비우면 루틴 없이 시작한다. 오늘 진행 중인 운동이 있으면 그 운동을 돌려준다)
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/workouts", params, config);
    },

    // 홈 운동 카드의 오늘 운동 상태 (status: WorkoutStatus), 운동 중일 때 운동 타이머 카드 값 (workout), 운동 완료일 때 [기록 보기] 의 운동 id (ended_workout_id)
    today(params = {}, config = {}) {
        return axiosInstance.get("/api/workouts/today", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/workouts/" + id, {...config, params: params});
    },

    // 세트 완료
    storeSet(id, params = {}, config = {}) {
        return axiosInstance.post("/api/workouts/" + id + "/sets", params, config);
    },

    // 일시정지. 운동 시간이 멈춘다
    pause(id, params = {}, config = {}) {
        return axiosInstance.post("/api/workouts/" + id + "/pause", params, config);
    },

    // 다시 시작
    resume(id, params = {}, config = {}) {
        return axiosInstance.post("/api/workouts/" + id + "/resume", params, config);
    },

    // 운동 기록 저장 (types: WorkoutType 목록, 하나 이상). 진행 중이면 끝내고 고른 부위, 유형을 남긴다
    record(id, params = {}, config = {}) {
        return axiosInstance.post("/api/workouts/" + id + "/record", params, config);
    },
}
export default workoutsApi;
