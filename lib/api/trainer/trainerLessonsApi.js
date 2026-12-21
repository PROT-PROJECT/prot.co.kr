import axiosInstance from "@/lib/util/axiosInstance";

const trainerLessonsApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/lessons", {...config, params: params});
    },

    start(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/start`, params, config);
    },

    show(lessonId, config = {}) {
        return axiosInstance.get(`/api/trainer/lessons/${lessonId}`, config);
    },

    storeSet(lessonId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/sets`, params, config);
    },

    memo(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/memo`, params, config);
    },

    pause(lessonId, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/pause`, {}, config);
    },

    resume(lessonId, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/resume`, {}, config);
    },

    end(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/end`, params, config);
    },

    updateJournal(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lessons/${lessonId}/journal`, params, config);
    },

    sendJournal(lessonId, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/journal/send`, {}, config);
    },

    storeJournalExercises(lessonId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/journal/exercises`, params, config);
    },

    records(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/lesson-records", {...config, params: params});
    },

    confirmRecord(lessonId, params = {}, config = {}) {
        return axiosInstance.patch(`/api/trainer/lesson-records/${lessonId}/confirm`, params, config);
    },

    journalDrafts(lessonId, params = {}, config = {}) {
        return axiosInstance.get(`/api/trainer/lessons/${lessonId}/journal-drafts`, {...config, params: params});
    },

    storeJournalDraft(lessonId, params = {}, config = {}) {
        return axiosInstance.post(`/api/trainer/lessons/${lessonId}/journal-drafts`, params, config);
    },
}
export default trainerLessonsApi;
