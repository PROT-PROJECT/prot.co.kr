import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 수업 (08). 지금 센터가 없으면 서버가 '선택한 헬스장이 없습니다.' 로 거절한다
const trainerLessonsApi = {
    // 내 수업 목록 (date: Y-m-d, status: SCHEDULED | COMPLETED, center_user_id, page, per_page). date 를 주면 응답에 그날 건수(counts: total, completed, scheduled)가 붙는다
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/lessons", {...config, params: params});
    },

    // 직접 등록한 시작 전 수업 취소
    cancelDirect(lessonId, config = {}) {
        return axiosInstance.delete(`/api/trainer/lessons/${lessonId}/direct`, config);
    },

    // 수업 시작 (routine_id). 오늘의 예정된 수업만 시작하고, 고른 일지로 수업일지가 생긴다
    start(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/start`, params, config);
    },

    // 수업 하나: 회원, 이용권, 수업 루틴(운동, 세트), 일지 운동 행과 기록한 세트, 지금 세트(journal.current_routine_set_id), 임시저장 수
    show(lessonId, config = {}) {
        return axiosInstance.get(`/api/trainer/lessons/${lessonId}`, config);
    },

    // 세트 완료 (routine_set_id, weight, reps). 진행 중 수업에만 남고, 응답은 바뀐 수업이다
    storeSet(lessonId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/sets`, params, config);
    },

    // 수업 메모 (memo, 300자). 빈 값이면 지운다. 진행 중 수업에만 남긴다
    memo(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/memo`, params, config);
    },

    // 일시정지. 수업 시간이 멈춘다. 진행 중 수업에만 쓰고, 응답은 바뀐 수업이다 (paused_at, elapsed_seconds)
    pause(lessonId, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/pause`, {}, config);
    },

    // 다시 시작. 멈춘 시간을 빼고 수업 시간을 이어 센다. 응답은 바뀐 수업이다
    resume(lessonId, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/resume`, {}, config);
    },

    // 수업 종료. 회원과의 대화에 수업 종료 카드가 들어가고 회원에게 수업 종료 알림이 간다
    end(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/end`, params, config);
    },

    // 수업일지 보내기, 수정 후 보내기 (review 필수 300자, exercises: [{id: 일지 운동 행 id, comment, weight, reps}], 무게와 횟수는 고친 행만). 끝난 수업에만 쓴다. 처음 작성한 때(written_at)는 바뀌지 않는다
    // send: 0 이면 저장만 하고 회원에게 보내지 않는다 (지난 수업 기록). 비우면 작성완료처럼 보낸다
    updateJournal(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/journal`, params, config);
    },

    // 저장한 수업일지를 회원에게 보내기. 회원에게 일지가 보이고 수업일지 도착 카드와 알림이 간다 (한 번만)
    sendJournal(lessonId, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/journal/send`, {}, config);
    },

    // 지난 수업 일지에 운동과 세트 추가 (exercises: [{exercise_id, sets: [{weight, reps}]}]). 끝난 수업의 회원에게 보내기 전 일지에만 더한다
    // 일지에 이미 있는 운동이면 그 운동 행에 세트를 더한다. 응답은 바뀐 수업이다
    storeJournalExercises(lessonId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/journal/exercises`, params, config);
    },

    // 지난 수업 기록 목록 (page, per_page). 예약 시간이 끝나도록 시작하지 않은 수업과 일지를 저장하지 않은 끝난 수업, 최근 것부터. 행마다 record_status 가 있다
    records(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/lesson-records", {...config, params: params});
    },

    // 진행 확인 (started_at, ended_at: 'HH:MM'). 시작하지 않고 지난 수업을 실제 시간으로 끝낸 수업으로 바꾼다. 회원에게 보내기 전에는 다시 고칠 수 있다
    confirmRecord(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lesson-records/${lessonId}/confirm`, params, config);
    },

    // 임시저장 내역 (page). 최근 저장부터, content 는 저장한 총평과 운동별 코멘트다
    journalDrafts(lessonId, params = {}, config = {}) {
        return axiosInstance.get(`/api/trainer/lessons/${lessonId}/journal-drafts`, {...config, params: params});
    },

    // 임시저장 (review, exercises). 총평, 코멘트, 고친 무게와 횟수가 모두 비면 서버가 거절한다
    storeJournalDraft(lessonId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/journal-drafts`, params, config);
    },
}
export default trainerLessonsApi;
