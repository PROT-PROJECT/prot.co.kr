import axiosInstance from "@/lib/util/axiosInstance";
import store from "@/app/store";

const usersApi = {
    // 내 정보. 두 번째 인자 자리라 axios 설정(skipRedirect 등)을 받는다 (useAuth.refreshUser)
    me(params = {}) {
        return axiosInstance.get("/api/users/me", params);
    },

    // 닉네임 바꾸기 (nickname)
    update(params = {}, config = {}) {
        return axiosInstance.patch("/api/users/me", params, config);
    },

    // 위치기반서비스 이용약관 동의 (useLocationAgreement). 받는 값이 없고 응답은 내 정보다
    agreeLocation(params = {}, config = {}) {
        return axiosInstance.post("/api/users/me/location-agreement", params, config);
    },
    withdrawLocation() {
        return axiosInstance.delete("/api/users/me/location-agreement");
    },

    // 탈퇴 (withdraw_reason, 16)
    destroy(params = {}, config = {}) {
        return axiosInstance.delete("/api/users", {...config, params: params});
    }
}
export default usersApi;
