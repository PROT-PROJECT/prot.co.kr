import axiosInstance from "@/lib/util/axiosInstance";

// 회원 성장: 출석으로 쌓는 경험치와 칭호 (Figma 수정본 12-04. 홈 출석과 칭호 요약, 체크인과 마이의 나의 성장 바로가기, 나의 성장, 칭호 보관함, 마이 대표 칭호)
const growthApi = {
    show(params = {}, config = {}) {
        return axiosInstance.get("/api/growth", {...config, params: params});
    },

    // 대표 칭호 변경 (representative_title: MemberTitle). 얻은 칭호만 고를 수 있다
    updateRepresentativeTitle(params = {}, config = {}) {
        return axiosInstance.patch("/api/growth/representative-title", params, config);
    },
}
export default growthApi;
