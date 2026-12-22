import axiosInstance from "@/lib/util/axiosInstance";

// 수업일지 외부 링크 미리보기 (추가 PT 일지 링크 시트). 서버가 주소의 제목, 출처, 대표 이미지를 읽어준다
const trainerLinkPreviewsApi = {
    // 링크 미리보기 (url). 응답 {url, domain, title, site_name, image_url, is_youtube}. 읽지 못한 값은 null 이다
    show(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/link-previews", {...config, params: params});
    },
}
export default trainerLinkPreviewsApi;
