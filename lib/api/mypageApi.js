import axiosInstance from "@/lib/util/axiosInstance";

// 마이 숫자 칸 (16)
const mypageApi = {
    show(params = {}, config = {}) {
        return axiosInstance.get("/api/mypage", {...config, params: params});
    },
}
export default mypageApi;
