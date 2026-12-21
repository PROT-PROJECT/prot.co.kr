import axiosInstance from "@/lib/util/axiosInstance";

const adminCenterAppStatsApi = {
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/admin/center-app-stats/summary", {...config, params: params});
    },
};

export default adminCenterAppStatsApi;
