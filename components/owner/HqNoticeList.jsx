'use client';

import {useQuery} from "@tanstack/react-query";
import {bodySmallClassName, cardClassName, captionClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import hqNoticesApi from "@/lib/api/hqNoticesApi";
import {formatDate} from "@/lib/util/utils";

// 공지/이벤트 화면 위의 본사 공지. 최근 3건만, 있을 때만 그린다. 제목을 누르면 내용이 펼쳐진다
export default function HqNoticeList() {
    const {data: notices} = useQuery({
        queryKey: ['owner', 'hq-notices'],
        queryFn: () => hqNoticesApi.ownerIndex().then(response => response.data.data),
    });

    if (notices === undefined || notices.length === 0) return null;

    return (
        <section className={`mt-[20px] px-[20px] py-[16px] ${cardClassName}`}>
            <h2 className={`font-extrabold ${bodySmallClassName} ${primaryTextClassName}`}>본사 공지</h2>
            <ul className="mt-[8px] flex flex-col gap-[8px]">
                {notices.slice(0, 3).map(notice => (
                    <li key={notice.id}>
                        <details>
                            <summary className={`cursor-pointer font-semibold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>
                                {notice.title} <span className={`font-normal ${captionClassName} ${secondaryTextClassName}`}>{formatDate(notice.created_at)}</span>
                            </summary>
                            <p className={`mt-[6px] whitespace-pre-wrap wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{notice.body}</p>
                        </details>
                    </li>
                ))}
            </ul>
        </section>
    );
}
