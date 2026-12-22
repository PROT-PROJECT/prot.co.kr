import TrainerNewsPost from "@/components/trainer/TrainerNewsPost";

// 트레이너앱 게시글 상세. Figma 게시글화면_트레이너(1:9275), 다크(31:30889) 390x844 기준
// 회원앱 게시글화면_회원(1:4954)과 좌표, 색, 문구가 같아서 같은 NewsNoticePost 로 트레이너 소식 API 의 글을 그린다 (TrainerNewsPost). 주소의 id 는 게시글(notices) id 다
// 화면이 브라우저에서 열리면 조회수를 한 번 올린다 (POST /api/trainer/notices/{notice}/view, TrainerNewsPost 의 ViewCounter). 실패해도 알림을 띄우지 않는다
// Figma 뒤로가기에는 연결이 없다. 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 연결을 가진 헬스장 소식(1:9207)으로 간다
export default async function Page(props) {
    const params = await props.params;
    return (
        <TrainerNewsPost noticeId={params.id}/>
    );
}
