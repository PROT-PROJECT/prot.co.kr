import axiosInstance from "@/lib/util/axiosInstance";

// 회원의 센터 고르기, 헬스장 변경 (01, 02). 고른 센터가 지금 센터가 된다
const centerUsersApi = {
    // center_id, agrees.third_party (처음 연결하는 센터는 개인정보 제공 동의가 있어야 한다)
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/center-users", params, config);
    },
}
export default centerUsersApi;
