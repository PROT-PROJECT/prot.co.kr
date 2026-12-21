'use client';

import EmptyNotice from "@/components/app/EmptyNotice";
import PostRow from "@/components/app/PostRow";
import {NewsPostRows, NewsPostRowsSkeleton} from "@/components/app/NewsPostList";
import useNoticesQuery from "@/hooks/useNoticesQuery";
import {noticeSources} from "@/lib/api/noticeSources";
import {formatMonthDay} from "@/lib/util/utils";

export function NoticeRow({notice, isLinked, source = noticeSources.user}) {
    return (
        <li>
            <PostRow post={{type: notice.type, title: notice.title, date: formatMonthDay(notice.published_at)}} href={isLinked ? `${source.newsHref}/${notice.id}` : undefined}/>
        </li>
    );
}

export function NoticeEmptyNotice({listClassName, children}) {
    return <EmptyNotice className={`${listClassName} px-[10px]`}>{children}</EmptyNotice>;
}

export default function NoticePreviewRows({params, config, listClassName, emptyText, isLinked = false, source = noticeSources.user, enabled = true, serverQuery = null}) {
    const {data, isPending, isError} = useNoticesQuery(params, config, source, enabled, serverQuery);

    if (isPending) return <NewsPostRowsSkeleton rowCount={params.per_page} listClassName={listClassName} type={params.type}/>;

    if (isError) return null;

    if (data.data.length === 0) return <NoticeEmptyNotice listClassName={listClassName}>{emptyText}</NoticeEmptyNotice>;

    return (
        <NewsPostRows listClassName={listClassName}>
            {data.data.map(notice => <NoticeRow key={notice.id} notice={notice} isLinked={isLinked} source={source}/>)}
        </NewsPostRows>
    );
}
