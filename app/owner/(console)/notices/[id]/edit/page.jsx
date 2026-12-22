import NoticeForm from "@/components/owner/NoticeForm";

export const metadata = {
    title: '게시글 수정',
};

// 대표 웹 공지·이벤트 게시글 수정. Figma 공지·이벤트 · 게시글 수정(1:14263), 다크(31:37041) 1440x960 기준
// 공지·이벤트 목록 행의 연필 아이콘이 이 화면으로 온다 (Figma 에 들어오는 연결은 없다). 미리보기 패널(1:15118)을 같이 띄운다
// 주소의 id 게시글을 받아 폼에 채운다 (NoticeForm)
export default async function Page(props) {
    const params = await props.params;
    return <NoticeForm noticeId={params.id}/>;
}
