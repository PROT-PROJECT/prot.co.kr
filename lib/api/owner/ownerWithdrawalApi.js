import axiosInstance from "@/lib/util/axiosInstance";

// 대표 계정 직접 탈퇴 (Spring 에만 있다)
const ownerWithdrawalApi = {
    check() {
        return axiosInstance.get("/api/owner/withdrawal", {skipErrorPage: true, skipAlert: true});
    },

    // password, confirm
    withdraw(params = {}) {
        return axiosInstance.post("/api/owner/withdrawal", params, {skipNotFoundPage: true});
    },
};

export default ownerWithdrawalApi;
