import axiosInstance from "@/lib/util/axiosInstance";

// 대표 공지 이벤트 (13). 지금 센터의 글만 다룬다. 임시저장, 예약, 종료 글도 보인다
const ownerNoticesApi = {
    // 숫자 카드와 분류 탭 건수 (total_count, this_month_count, published_count, scheduled_count, notice_count, event_count, draft_count, this_month_view_count, last_month_view_count)
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/notices/summary", {...config, params: params});
    },

    // 목록 (type, status, word, page). 작성 시각 최근순
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/notices", {...config, params: params});
    },

    // 게시, 예약, 임시저장 (type, title, description, status, published_at, started_on, ended_on, is_banner, is_push, audiences, imgs)
    store(params = {}, config = {}) {
        return axiosInstance.post("/api/owner/notices", params, config);
    },

    // 수정 폼 값
    show(noticeId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/notices/${noticeId}`, {...config, params: params});
    },

    // 수정과 게시 상태 바꾸기 (store 와 같은 값. imgs 는 남길 이미지 {id, name, url} 와 새 파일)
    update(noticeId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/notices/${noticeId}`, params, config);
    },

    // 삭제 (조회 기록은 남는다)
    destroy(noticeId, params = {}, config = {}) {
        return axiosInstance.delete(`/api/owner/notices/${noticeId}`, {...config, params: params});
    },
}
export default ownerNoticesApi;
