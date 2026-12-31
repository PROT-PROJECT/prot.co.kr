import axiosInstance from "@/lib/util/axiosInstance";

const ownerCentersApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/centers", {...config, params: params});
    },

    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/centers", params, config);
    },

    select(centerId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/centers/${centerId}/select`, params, config);
    },

    show(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center", {...config, params: params});
    },

    appStats(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center/app-stats", {...config, params: params});
    },

    reissueCheckInCode(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center/check-in-code", params, config);
    },

    // 새 트레이너 초대 코드(7일). 이전 코드는 바로 만료된다
    issueTrainerInviteCode(config = {}) {
        return axiosInstance.post("/api/owner/center/trainer-invite-code", {}, config);
    },

    update(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center", params, config);
    },

    updateTossKey(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center/toss-key", params, config);
    },

    deleteTossKey(params = {}, config = {}) {
        return axiosInstance.delete("/api/owner/center/toss-key", {...config, params: params});
    },

    updateBeacon(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center/beacon", params, config);
    },

    deleteBeacon(params = {}, config = {}) {
        return axiosInstance.delete("/api/owner/center/beacon", {...config, params: params});
    },

    updateBookingCancelPolicy(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center/booking-cancel-policy", params, config);
    },

    // 지점 규정 (multi_pause_rule: BLOCK, EXTEND / refund_policy)
    updateBranchRules(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center/branch-rules", params, config);
    },

    updatePoint(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center/point", params, config);
    },
}
export default ownerCentersApi;
