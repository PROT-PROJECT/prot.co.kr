import axiosInstance from "@/lib/util/axiosInstance";

// 대표 지점 목록과 지금 센터 바꾸기(헬스장 바꾸기 메뉴), 지금 센터 정보(왼쪽 메뉴, 설정 헬스장 정보) (02)
const ownerCentersApi = {
    // 가진 지점 목록. 가입한 첫 지점이 위이고 페이지 없이 모두 온다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/centers", {...config, params: params});
    },

    // 지점 추가 (center_name, business_number, address, latitude, longitude). 사업자 상태를 확인하고 지금 센터를 새 지점으로 바꾼다. 응답은 바뀐 대표 내 정보
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/centers", params, config);
    },

    // 지금 센터 바꾸기 (가진 지점만). 응답은 바뀐 대표 내 정보
    select(centerId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/centers/${centerId}/select`, params, config);
    },

    // 지금 센터 정보 (가입 코드, 회원 수 users_count, 트레이너 수 trainers_count, 편의시설, 체크인 비콘 beacon_uuid, beacon_major)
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

    // 지금 센터 토스페이먼츠 키 등록, 변경 (client_key, secret_key. 설정 헬스장 정보의 토스페이먼츠 결제 카드). 응답은 바뀐 센터 정보이고 시크릿 키는 오지 않는다
    updateTossKey(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center/toss-key", params, config);
    },

    // 지금 센터 토스페이먼츠 키 등록 해제. 응답은 바뀐 센터 정보
    deleteTossKey(params = {}, config = {}) {
        return axiosInstance.delete("/api/owner/center/toss-key", {...config, params: params});
    },

    // 지금 센터 체크인 비콘 등록, 변경 (beacon_uuid, beacon_major. 설정 헬스장 정보의 체크인 비콘 카드). 등록하면 회원은 앱 비콘으로만 체크인한다. 응답은 바뀐 센터 정보
    updateBeacon(params = {}, config = {}) {
        return axiosInstance.patch("/api/owner/center/beacon", params, config);
    },

    // 지금 센터 체크인 비콘 등록 해제. 회원은 체크인 QR 로 체크인한다. 응답은 바뀐 센터 정보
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
