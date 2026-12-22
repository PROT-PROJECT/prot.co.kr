import axiosInstance from "@/lib/util/axiosInstance";

// 루틴확인 (09)
const routinesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/routines", {...config, params: params});
    },
}
export default routinesApi;
