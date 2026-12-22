import NoticeForm from "@/components/owner/NoticeForm";

export const metadata = {
    title: '게시글 작성',
};

// 대표 웹 공지·이벤트 게시글 작성. Figma 공지·이벤트 · 게시글 작성(1:14114), 다크(31:36892) 1440x960 기준
// 공지·이벤트 목록의 글쓰기(31:69930)가 이 화면으로 온다. 미리보기 패널(1:15118)을 같이 띄운다
export default function Page() {
    return <NoticeForm/>;
}
