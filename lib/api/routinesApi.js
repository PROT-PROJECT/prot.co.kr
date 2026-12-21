import axiosInstance from "@/lib/util/axiosInstance";

const routinesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/routines", {...config, params: params});
    },
}
export default routinesApi;
