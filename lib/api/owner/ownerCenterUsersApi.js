import axiosInstance from "@/lib/util/axiosInstance";

// 대표 회원 관리 (11). 숫자 카드와 상태 탭 인원, 회원 표, 회원 추가와 수정, 삭제, 일괄 연동
const ownerCenterUsersApi = {
    // 숫자 카드와 상태 탭 인원 (total_count, joined_this_month_count, pt_active_count, re_registration_rate, status_counts)
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-users/summary", {...config, params: params});
    },

    // 회원 표 (status, word, page, per_page). 회원권, PT 이용권, 방문 수, 상태가 같이 온다
    // 현장 결제 등록 (pt_product_id, seller_trainer_id, method, installment_months)
    sellPt(centerUserId, params = {}, config = {}) {
        return axiosInstance.post(`/api/owner/center-users/${centerUserId}/pt-sales`, params, config);
    },

    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-users", {...config, params: params});
    },

    // 회원 추가
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/center-users", params, config);
    },

    // 회원 수정
    update(centerUserId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/center-users/${centerUserId}`, params, config);
    },

    // 회원 삭제. 예정된 수업이 있으면 서버 문구로 거절한다
    destroy(centerUserId, params = {}, config = {}) {
        return axiosInstance.delete(`/api/owner/center-users/${centerUserId}`, {...config, params: params});
    },

    // 회원 엑셀 일괄 등록 (rows: 행 목록의 JSON 글자, dry_run)
    importRows(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/center-users/import", params, config);
    },

    // PROT 팀 대행 등록의 처리위탁 동의 (agreed_at)
    importConsent(config = {}) {
        return axiosInstance.get("/api/owner/member-import-consent", config);
    },

    saveImportConsent(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/member-import-consent", params, config);
    },

    // 고른 회원 가운데 연락처가 같고 동의한 앱 회원을 바로 잇는다 (ids). 행마다 결과(results)가 온다
    linkNow(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/center-users/link-now", params, config);
    },

    // 고른 회원에게 회원 정보 연동 요청 (ids)
    requestLink(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/center-users/link-requests", params, config);
    },
}
export default ownerCenterUsersApi;
