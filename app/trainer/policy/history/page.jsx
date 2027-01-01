import ArchivedPolicy from "@/components/app/ArchivedPolicy";

export default function Page({searchParams}) {
    return <ArchivedPolicy searchParams={searchParams} variant="trainer" fallbackHref="/trainer/mypage/consents"/>;
}
