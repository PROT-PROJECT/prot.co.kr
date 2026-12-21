import axiosInstance from "@/lib/util/axiosInstance";

const trainerExercisesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/exercises", {...config, params: params});
    },
}
export default trainerExercisesApi;
