import ViewCounter from "@/components/ViewCounter";
import NewsNoticePost from "@/components/app/NewsNoticePost";

export default async function Page(props) {
    const params = await props.params;
    return (
        <>
            <NewsNoticePost noticeId={params.id} variant="user"/>
            <ViewCounter type="notices" id={params.id}/>
        </>
    );
}
