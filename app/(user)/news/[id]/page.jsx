import ViewCounter from "@/components/ViewCounter";
import NewsNoticePost from "@/components/app/NewsNoticePost";

// 회원앱 게시글 상세. Figma 게시글화면_회원(1:4954), 다크(31:25218) 390x844 기준
// 머리줄과 제목 줄 모양은 트레이너앱 게시글과 같이 쓰는 NewsPostDetail 부품이 그리고, 글은 트레이너앱과 같이 쓰는 NewsNoticePost 가 공지 API 로 받는다. 주소의 id 는 게시글(notices) id 다
// 화면이 브라우저에서 열리면 조회수를 한 번 올린다 (POST /api/notices/{notice}/view, ViewCounter). 실패해도 알림을 띄우지 않는다 (같은 IP 요청이 많으면 서버가 429 로 막는다, 13-H)
// 뒤로가기는 이전 화면으로 돌아가고, 기록이 없으면 소식(1:4875, Figma 연결 대상)으로 간다
export default async function Page(props) {
    const params = await props.params;
    return (
        <>
            <NewsNoticePost noticeId={params.id} variant="user"/>
            <ViewCounter type="notices" id={params.id}/>
        </>
    );
}
