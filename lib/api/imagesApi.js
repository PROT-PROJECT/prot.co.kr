import axiosInstance from "@/lib/util/axiosInstance";

const imagesApi = {
    store(params = {}) {
        return axiosInstance.post("/api/images", params);
    },

}
export default imagesApi;
