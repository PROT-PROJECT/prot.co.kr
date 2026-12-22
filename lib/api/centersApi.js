import axiosInstance from "@/lib/util/axiosInstance";

// 센터 목록과 자세히보기 (02). 로그인 없이 부른다
const centersApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/centers", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/centers/" + id, {...config, params: params});
    },
}
export default centersApi;
