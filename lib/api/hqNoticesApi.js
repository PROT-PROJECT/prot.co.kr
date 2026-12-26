import axiosInstance from "@/lib/util/axiosInstance";

// 본사 공지. 대표는 읽고 관리자는 쓰고 지운다
const hqNoticesApi = {
    ownerIndex(params = {}) {
        return axiosInstance.get("/api/owner/hq-notices", {params});
    },

    adminIndex(params = {}) {
        return axiosInstance.get("/api/admin/hq-notices", {params});
    },

    store(params = {}) {
        return axiosInstance.post("/api/admin/hq-notices", params);
    },

    destroy(id) {
        return axiosInstance.delete("/api/admin/hq-notices/" + id);
    },
}
export default hqNoticesApi;
