import axiosInstance from "@/lib/util/axiosInstance";

const trainerCenterExercisesApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/center-exercises", params, config);
    },
}
export default trainerCenterExercisesApi;
