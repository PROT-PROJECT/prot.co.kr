import axiosInstance from "@/lib/util/axiosInstance";

const ownerLessonsApi = {
    show(id, config = {}) {
        return axiosInstance.get("/api/owner/lessons/" + id, config);
    },

    linkPreview(id, config = {}) {
        return axiosInstance.get("/api/owner/lessons/" + id + "/link-preview", config);
    },
}
export default ownerLessonsApi;
