import axiosInstance from "@/lib/util/axiosInstance";

const trainerCentersApi = {
    centerTrainers(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/center-trainers", {...config, params: params});
    },

    storeCenterTrainer(params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/center-trainers", params, config);
    },

    destroyCenterTrainer(centerTrainerId, config = {}) {
        return axiosInstance.delete("/api/trainer/center-trainers/" + centerTrainerId, config);
    },

    select(centerId, config = {}) {
        return axiosInstance.patch("/api/trainer/centers/" + centerId + "/select", {}, config);
    },
}
export default trainerCentersApi;
