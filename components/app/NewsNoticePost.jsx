'use client';

import "@/public/css/quill.css";
import {useQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import EditorContent from "@/components/EditorContent";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import {NewsPostHeading, NewsPostHeadingSkeleton, NewsPostLayout, newsPostBodyClassName, noticeBodyClassName} from "@/components/app/NewsPostDetail";
import {noticeSources} from "@/lib/api/noticeSources";
import {SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {formatDate, isNotFoundError} from "@/lib/util/utils";

const imageListClassName = 'mt-[17.543px] flex flex-col gap-[12px]';

const bodyClassName = `mt-[20.59px] ${newsPostBodyClassName} ${noticeBodyClassName}`;

export default function NewsNoticePost({noticeId, variant, enabled = true}) {
    const source = noticeSources[variant];
    const {data: notice, isPending, isError, error} = useQuery({
        queryKey: [...source.queryKey, noticeId],
        queryFn: () => source.api.show(noticeId, {}, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG).then(response => response.data.data),
        enabled,
    });
    const isDeleted = isError && isNotFoundError(error);

    return (
        <NewsPostLayout fallbackHref={source.newsHref}>
            {isPending && <NewsNoticePostSkeleton/>}

            {isDeleted && <EmptyNotice className="mt-[24px]">삭제된 게시글이에요</EmptyNotice>}

            {!isPending && !isError && (
                <>
                    <NewsPostHeading type={notice.type} date={formatDate(notice.published_at, '.')} title={notice.title}/>

                    {notice.imgs.length > 0 && (
                        <ul className={imageListClassName}>
                            {notice.imgs.map(img => (
                                <li key={img.id}>
                                    <Img src={img.url} alt="" className="w-full rounded-[27.614px]"/>
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className={`select-text ${bodyClassName}`}>
                        <EditorContent description={notice.description}/>
                    </div>
                </>
            )}
        </NewsPostLayout>
    );
}

function NewsNoticePostSkeleton() {
    return (
        <div aria-busy="true">
            <NewsPostHeadingSkeleton/>
            <Skeleton className="mt-[17.543px] h-[199.991px] rounded-[27.614px]"/>
            <div className="mt-[20.59px] py-[4px]">
                <Skeleton className="h-[16px] w-[280px] max-w-full rounded-[4px]"/>
            </div>
        </div>
    );
}
