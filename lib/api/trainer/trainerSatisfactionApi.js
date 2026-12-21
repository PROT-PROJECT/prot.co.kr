import axiosInstance from "@/lib/util/axiosInstance";

const trainerSatisfactionApi = {
    show(config = {}) {
        return axiosInstance.get("/api/trainer/satisfaction", config);
    },

    check(config = {}) {
        return axiosInstance.patch("/api/trainer/satisfaction/check", {}, config);
    },
}
export default trainerSatisfactionApi;
