import axiosInstance from "@/lib/util/axiosInstance";

// 소식 탭과 배너, 게시글 (13). 회원 홈 공지 2행도 목록을 부른다
const noticesApi = {
    index(params = {}, config = {}) {
        return axiosInstance.get("/api/notices", {...config, params: params});
    },

    show(id, params = {}, config = {}) {
        return axiosInstance.get("/api/notices/" + id, {...config, params: params});
    },

    // 조회수 올리기. 게시글 화면이 열렸을 때 상세와 따로 부른다 (같은 IP 의 횟수를 서버가 제한한다)
    view(id, config = {}) {
        return axiosInstance.post("/api/notices/" + id + "/view", {}, config);
    },
}
export default noticesApi;
