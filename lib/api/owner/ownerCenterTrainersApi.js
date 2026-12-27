import axiosInstance from "@/lib/util/axiosInstance";

// 대표 트레이너 관리 (11). 지금 센터의 트레이너 소속 행(CenterTrainer)이다. 경로의 id 는 trainers id 가 아니라 소속 행 id 다
const ownerCenterTrainersApi = {
    // 전체 트레이너 카드와 상태 탭 인원 (total_count, joined_this_month_count, status_counts)
    summary(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-trainers/summary", {...config, params: params});
    },

    // 트레이너 표 (status, word, page, per_page). 입사일 최근순
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/owner/center-trainers", {...config, params: params});
    },

    // 트레이너 상세 (specialties, career_years, work_hours, completed_count, scheduled_count)
    show(centerTrainerId, config = {}) {
        return axiosInstance.get(`/api/owner/center-trainers/${centerTrainerId}`, config);
    },

    // 트레이너별 수업 만족도 (respondent_count, satisfied_count, dissatisfied_count, trainers)
    satisfaction(config = {}) {
        return axiosInstance.get("/api/owner/center-trainers/satisfaction", config);
    },

    // 대표 전용 의견함의 응답 목록
    satisfactionResponses(centerTrainerId, config = {}) {
        return axiosInstance.get(`/api/owner/center-trainers/${centerTrainerId}/satisfaction-responses`, config);
    },

    // 정보 수정 (name, status). 예정된 수업이나 대기 중인 신청이 있으면 퇴사로 바꿀 수 없다 (서버 문구)
    update(centerTrainerId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/owner/center-trainers/${centerTrainerId}`, params, config);
    },

    // 센터에서 삭제. 담당 회원의 PT 나 대기 중인 신청이 남아 있으면 서버 문구로 거절한다
    destroy(centerTrainerId, params = {}, config = {}) {
        return axiosInstance.delete(`/api/owner/center-trainers/${centerTrainerId}`, {...config, params: params});
    },

    // 회원 리스트 패널 (status, word, page, per_page). 응답에 칩 인원 total_count, status_counts 가 붙는다
    users(centerTrainerId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/center-trainers/${centerTrainerId}/users`, {...config, params: params});
    },

    // 회원별 정보 (이름, lesson_number, status, 코칭 메모)
    user(centerTrainerId, centerUserId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/center-trainers/${centerTrainerId}/users/${centerUserId}`, {...config, params: params});
    },

    // 회원별 PT 내역 (완료 수업, 최근 수업부터. page, per_page)
    userLessons(centerTrainerId, centerUserId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/center-trainers/${centerTrainerId}/users/${centerUserId}/lessons`, {...config, params: params});
    },

    // 작성된 루틴 (이 트레이너가 이 회원에게 쓴 저장한 루틴, 최근 작성순. page, per_page)
    userRoutines(centerTrainerId, centerUserId, params = {}, config = {}) {
        return axiosInstance.get(`/api/owner/center-trainers/${centerTrainerId}/users/${centerUserId}/routines`, {...config, params: params});
    },
}
export default ownerCenterTrainersApi;
