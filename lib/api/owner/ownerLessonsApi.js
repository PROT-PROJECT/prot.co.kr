import axiosInstance from "@/lib/util/axiosInstance";

// 대표 웹 수업일지 패널 (트레이너 관리 회원별 정보의 PT 내역 카드, 대시보드 방금 작성된 수업 일지 행). 지금 센터 수업만 본다
const ownerLessonsApi = {
    // 대체 수업: 시작 전 수업의 트레이너 바꾸기 (trainer_id)
    changeTrainer(id, params, config = {}) {
        return axiosInstance.patch(`/api/owner/lessons/${id}/trainer`, params, config);
    },

    // 수업과 수업일지 (center_user, trainer, journal.exercises). 시작하지 않은 수업은 journal 이 null, 회원에게 보내기 전 일지는 written_at, review, 코멘트가 null 이다
    show(id, config = {}) {
        return axiosInstance.get("/api/owner/lessons/" + id, config);
    },

    // 첨부 자료 카드: 수업일지에 붙인 외부 링크의 미리보기 {url, domain, title, site_name, image_url, is_youtube}. 읽지 못한 값은 null 이다
    linkPreview(id, config = {}) {
        return axiosInstance.get("/api/owner/lessons/" + id + "/link-preview", config);
    },
}
export default ownerLessonsApi;
