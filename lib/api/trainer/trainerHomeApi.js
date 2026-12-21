import axiosInstance from "@/lib/util/axiosInstance";

const trainerHomeApi = {
    index(config = {}) {
        return axiosInstance.get("/api/trainer/home", config);
    },
}
export default trainerHomeApi;
