import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 가능시간 (07). 지금 센터가 없으면 서버가 거절한다
const trainerAvailabilitiesApi = {
    // 그 주(date 가 든 주의 월 ~ 일) 가능 칸과 수업 마감 칸. started_on, ended_on, availabilities, lessons
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/availabilities", {...config, params: params});
    },

    // 가능시간 등록 (day, start_time, end_time, repeat_type, slot_minutes, ended_on, notify_users). 첫 날짜는 서버가 정한다
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/availabilities", params, config);
    },

    // 가능시간 수정. 보내는 값은 등록과 같다
    update(id, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/availabilities/${id}`, params, config);
    },

    destroy(id, params = {}, config = {}) {
        return axiosInstance.delete(`/api/trainer/availabilities/${id}`, {...config, params: params});
    },
}
export default trainerAvailabilitiesApi;
