import NoticePreviewRows from "@/components/app/NoticeRows";
import {NoticeType} from "@/enums/types";

// 홈_회원(1:5768) 의 공지사항 2행 (03 화면별 API, 13). GET /api/notices?type=NOTICE&per_page=2 로 지금 센터의 최근 공지 두 개를 그린다
// 쿼리와 행 목록(받기 전 자리, 빈 안내 포함)은 소식 전체 탭과 같은 NoticePreviewRows 다
// 날짜(5월 1일)는 게시 시각(published_at)이다
// 공지 행은 누르면 그 공지 상세(/news/{id})로 간다. Figma 홈의 공지 행에는 이동 연결이 없지만 사용자 지시(11-23)로 소식과 같이 연결했다
// 홈 페이지가 서버에서 같은 조건으로 미리 받아(SSR) serverNotices 로 넘긴다
export const homeNoticeParams = {type: NoticeType.NOTICE, per_page: 2};

// serverNotices: 서버 컴포넌트가 받은 응답 본문과 받은 시각 ({data, fetchedAt}). 서버에서 받지 못했으면 null
export default function HomeNotices({serverNotices = null}) {
    return <NoticePreviewRows params={homeNoticeParams} listClassName="mt-[8px]" emptyText="아직 공지사항이 없어요" isLinked serverQuery={serverNotices}/>;
}
