import axiosInstance from "@/lib/util/axiosInstance";

const growthApi = {
    show(params = {}, config = {}) {
        return axiosInstance.get("/api/growth", {...config, params: params});
    },

    updateRepresentativeTitle(params = {}, config = {}) {
        return axiosInstance.patch("/api/growth/representative-title", params, config);
    },
}
export default growthApi;
