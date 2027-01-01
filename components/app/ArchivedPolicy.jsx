import {notFound} from "next/navigation";
import PolicyDocument from "@/components/app/PolicyDocument";
import archive from "@/lib/policies/archive";

// 동의 내역에서 여는 지난 버전 원문 (?version=2027-01-01&document=USER_TERMS). html 은 우리가 게시했던 글이라 그대로 넣는다
export default async function ArchivedPolicy({searchParams, variant, fallbackHref}) {
    const {version, document} = await searchParams;
    const policy = archive[version]?.[variant]?.[document];
    if (!policy) notFound();

    return (
        <PolicyDocument title={policy.title} effectiveDate={policy.effectiveDate} fallbackHref={fallbackHref}>
            <div className="flex flex-col gap-[20px]" dangerouslySetInnerHTML={{__html: policy.html}}/>
        </PolicyDocument>
    );
}
