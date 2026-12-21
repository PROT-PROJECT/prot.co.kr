import axiosInstance from "@/lib/util/axiosInstance";

const ownerDashboardApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/dashboard", {...config, params: params});
    },

    trainerTimetable(config = {}) {
        return axiosInstance.get("/api/owner/dashboard/trainer-timetable", config);
    },

    lessonJournals(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/dashboard/lesson-journals", {...config, params: params});
    },
}
export default ownerDashboardApi;
