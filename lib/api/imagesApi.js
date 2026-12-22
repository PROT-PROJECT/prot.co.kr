import axiosInstance from "@/lib/util/axiosInstance";

const imagesApi = {
    // 저장
    store(params = {}) {
        return axiosInstance.post("/api/images", params);
    },

}
export default imagesApi;
