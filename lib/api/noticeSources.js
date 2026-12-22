import noticesApi from "@/lib/api/noticesApi";
import trainerNoticesApi from "@/lib/api/trainer/trainerNoticesApi";

// 소식(공지, 이벤트)을 받는 곳. 회원앱 소식과 트레이너앱 헬스장 소식이 같은 화면 부품을 쓰고 API, 쿼리 키, 주소만 다르다 (13 화면별 API 32, 33, 74, 75)
// queryKey: 쿼리 키 앞부분, api: 목록, 상세 API, newsHref: 소식 화면 주소 (게시글 주소는 {newsHref}/{id})
export const noticeSources = {
    user: {queryKey: ['notices'], api: noticesApi, newsHref: '/news'},
    trainer: {queryKey: ['trainer', 'notices'], api: trainerNoticesApi, newsHref: '/trainer/news'},
};
