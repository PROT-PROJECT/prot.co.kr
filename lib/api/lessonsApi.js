import axiosInstance from "@/lib/util/axiosInstance";

// 마이피티 다가오는 일정, 지난 수업, 수업일지확인 (08)과 수업 만족도 (06)
const lessonsApi = {
    // 확인을 기다리는 내 수업
    confirmations(config = {}) {
        return axiosInstance.get("/api/lesson-confirmations", config);
    },

    confirm(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/lessons/" + id + "/confirmation", params, config);
    },

    index(params = {}, config = {}) {
        return axiosInstance.get("/api/lessons", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/lessons/" + id, {...config, params: params});
    },

    // 수업일지확인 첨부 자료 카드: 트레이너가 수업일지에 붙인 외부 링크의 미리보기 {url, domain, title, site_name, image_url, is_youtube}. 읽지 못한 값은 null 이다
    linkPreview(id, config = {}) {
        return axiosInstance.get("/api/lessons/" + id + "/link-preview", config);
    },

    // 수업 만족도 화면의 위 카드(회차, 트레이너)와 지금 응답 (06)
    satisfaction(id, config = {}) {
        return axiosInstance.get("/api/lessons/" + id + "/satisfaction", config);
    },

    // 수업 만족도 응답 저장 (satisfaction: LessonSatisfaction). 다시 들어와 바꿀 수 있다
    updateSatisfaction(id, params = {}, config = {}) {
        return axiosInstance.patch("/api/lessons/" + id + "/satisfaction", params, config);
    },
}
export default lessonsApi;
