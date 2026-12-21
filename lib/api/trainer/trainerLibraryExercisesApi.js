import axiosInstance from "@/lib/util/axiosInstance";

const trainerLibraryExercisesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/library-exercises", {...config, params: params});
    },
}
export default trainerLibraryExercisesApi;
