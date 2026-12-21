import axiosInstance from "@/lib/util/axiosInstance";

const appInstallsApi = {
    store(params = {}, config = {}) {
        return axiosInstance.post('/api/app-installs', params, config);
    },
};

export default appInstallsApi;
