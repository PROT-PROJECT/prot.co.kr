import axiosInstance from "@/lib/util/axiosInstance";

const ownerExercisesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/exercises", {...config, params: params});
    },
};
export default ownerExercisesApi;
