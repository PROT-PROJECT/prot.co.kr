import axiosInstance from "@/lib/util/axiosInstance";

const workoutsApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/workouts", params, config);
    },

    today(params = {}, config = {}) {
        return axiosInstance.get("/api/workouts/today", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/workouts/" + id, {...config, params: params});
    },

    storeSet(id, params = {}, config = {}) {
        return axiosInstance.post("/api/workouts/" + id + "/sets", params, config);
    },

    pause(id, params = {}, config = {}) {
        return axiosInstance.post("/api/workouts/" + id + "/pause", params, config);
    },

    resume(id, params = {}, config = {}) {
        return axiosInstance.post("/api/workouts/" + id + "/resume", params, config);
    },

    record(id, params = {}, config = {}) {
        return axiosInstance.post("/api/workouts/" + id + "/record", params, config);
    },
}
export default workoutsApi;
