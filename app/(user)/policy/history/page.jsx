import ArchivedPolicy from "@/components/app/ArchivedPolicy";

export default function Page({searchParams}) {
    return <ArchivedPolicy searchParams={searchParams} variant="user" fallbackHref="/mypage/consents"/>;
}
