import axiosInstance from "@/lib/util/axiosInstance";

const centersApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/centers", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/centers/" + id, {...config, params: params});
    },
}
export default centersApi;
