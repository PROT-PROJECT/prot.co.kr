import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 탐색, 프로필 (06)와 시간표, 예약 옵션, 예약 시간 칸 (07)
const trainersApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainers", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainers/" + id, {...config, params: params});
    },

    reviews(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainers/" + id + "/reviews", {...config, params: params});
    },

    availabilities(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainers/" + id + "/availabilities", {...config, params: params});
    },

    // 예약 일정의 시간 칸
    slots(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainers/" + id + "/availabilities/slots", {...config, params: params});
    },

    // 예약 옵션
    bookingOptions(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainers/" + id + "/booking-options", {...config, params: params});
    },
}
export default trainersApi;
