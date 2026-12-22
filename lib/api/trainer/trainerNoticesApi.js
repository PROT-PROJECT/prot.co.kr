import axiosInstance from "@/lib/util/axiosInstance";

// 트레이너 헬스장 소식 (13). 지금 센터의 게시중 글 가운데 트레이너에게 보이는 글이 게시 시각 역순으로 온다
const trainerNoticesApi = {
    // 목록 (type, is_banner, word, page, per_page)
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/notices", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/trainer/notices/" + id, {...config, params: params});
    },

    // 조회수 올리기. 게시글 화면이 열렸을 때 상세와 따로 부른다 (ViewCounter)
    view(id, config = {}) {
        return axiosInstance.post("/api/trainer/notices/" + id + "/view", {}, config);
    },
}
export default trainerNoticesApi;
