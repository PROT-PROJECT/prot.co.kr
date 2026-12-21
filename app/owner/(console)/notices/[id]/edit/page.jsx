import NoticeForm from "@/components/owner/NoticeForm";

export const metadata = {
    title: '게시글 수정',
};

export default async function Page(props) {
    const params = await props.params;
    return <NoticeForm noticeId={params.id}/>;
}
