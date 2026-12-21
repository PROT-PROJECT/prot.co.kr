import axiosInstance from "@/lib/util/axiosInstance";

const trainerLinkPreviewsApi = {
    show(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/link-previews", {...config, params: params});
    },
}
export default trainerLinkPreviewsApi;
