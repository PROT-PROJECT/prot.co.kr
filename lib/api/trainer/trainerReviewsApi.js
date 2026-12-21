import axiosInstance from "@/lib/util/axiosInstance";

const trainerReviewsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/reviews", {...config, params: params});
    },

    summary(config = {}) {
        return axiosInstance.get("/api/trainer/reviews/summary", config);
    },

    updatePrivate(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/reviews/" + id + "/private", params, config);
    },

    reply(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/trainer/reviews/" + id + "/reply", params, config);
    },

    deleteReply(id, config = {}) {
        return axiosInstance.delete("/api/trainer/reviews/" + id + "/reply", config);
    },

    report(id, params = {}, config = {}) {
        return axiosInstance.post("/api/trainer/reviews/" + id + "/reports", params, config);
    },
}
export default trainerReviewsApi;
