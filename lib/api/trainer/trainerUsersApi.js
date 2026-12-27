import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너의 담당 회원 (11, 백엔드 TrainerUser 의 /api/trainer/users). 회원은 User 로 부른다 (정해야할것 00-1)
// 회원앱의 트레이너 등록 모듈(lib/api/trainerUsersApi.js, /api/trainer-users)과 이름이 같지만 다른 API 다. 한 파일에서 둘을 같이 쓰면 import 이름을 바꾼다
// 지금 센터가 없으면 서버가 거절한다
const trainerUsersApi = {
    // 담당 회원 목록 (page, per_page 등). 응답 meta.total 이 담당 회원 수
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/users", {...config, params: params});
    },

    // 회원 상세: 이름, 상태, 'N번째', 오늘의 PT(today_lesson), 코칭 메모. id 는 CenterUser id
    show(centerUserId, config = {}) {
        return axiosInstance.get(`/api/trainer/users/${centerUserId}`, config);
    },

    // 코칭 메모 수정 (coaching_memo). 비워서 보내면 메모를 지운다 (정해야할것 11-G)
    updateCoachingMemo(centerUserId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/users/${centerUserId}/coaching-memo`, params, config);
    },

    // 수업 직접 등록에 쓸 이용권과 남은 횟수
    directLessonOptions(centerUserId, config = {}) {
        return axiosInstance.get(`/api/trainer/users/${centerUserId}/direct-lesson`, config);
    },

    storeDirectLesson(centerUserId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/users/${centerUserId}/direct-lesson`, params, config);
    },
}
export default trainerUsersApi;
