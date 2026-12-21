import axiosInstance from "@/lib/util/axiosInstance";

const mypageApi = {
    show(params = {}, config = {}) {
        return axiosInstance.get("/api/mypage", {...config, params: params});
    },
}
export default mypageApi;
