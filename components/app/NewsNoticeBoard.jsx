'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import {NewsBannerSkeleton, NewsBannerSlider} from "@/components/app/NewsBanner";
import {allTabEventCount, allTabNoticeCount, NewsTabList, newsLayouts, useNewsTab} from "@/components/app/NewsBoard";
import {NewsPostRows, NewsPostRowsSkeleton, NewsPostSection} from "@/components/app/NewsPostList";
import NoticePreviewRows, {NoticeEmptyNotice, NoticeRow} from "@/components/app/NoticeRows";
import useNoticesQuery from "@/hooks/useNoticesQuery";
import {noticeSources} from "@/lib/api/noticeSources";
import {FormatNoticeType, NoticeType} from "@/enums/types";
import {formatMonthDay, getNextPageParam, getTotal} from "@/lib/util/utils";

const allTabBannerParams = {is_banner: 1};
const allTabNoticeParams = {type: NoticeType.NOTICE, per_page: allTabNoticeCount};
const allTabEventParams = {type: NoticeType.EVENT, per_page: allTabEventCount};
const noticeTabBannerParams = {is_banner: 1, type: NoticeType.NOTICE};
const eventTabBannerParams = {is_banner: 1, type: NoticeType.EVENT};

const quietConfig = {skipAlert: true};

const noticeTabSkeletonRowCount = 10;
const eventTabSkeletonRowCount = 7;

const formatBannerPeriod = (endedOn) => (endedOn === null ? null : `~ ${formatMonthDay(endedOn)}까지`);

const toBanner = (notice, source) => ({
    id: notice.id,
    href: `${source.newsHref}/${notice.id}`,
    label: notice.type,
    title: notice.title,
    period: formatBannerPeriod(notice.ended_on),
    imgUrl: notice.imgs.length > 0 ? notice.imgs[0].url : null,
});

export default function NewsNoticeBoard({variant, enabled = true}) {
    const {form, selectedType, selectTab} = useNewsTab();
    const layout = newsLayouts[variant];
    const source = noticeSources[variant];

    return (
        <>
            <NewsTabList variant={variant} selectedType={selectedType} onSelectTab={selectTab}/>

            {selectedType === '' && (
                <>
                    <NewsBanners params={allTabBannerParams} config={quietConfig} source={source} enabled={enabled} layout={layout} className={layout.allBannerClassName}/>
                    <NewsPostSection title={FormatNoticeType[NoticeType.NOTICE]} className="mt-[20px]">
                        <NoticePreviewRows params={allTabNoticeParams} source={source} enabled={enabled} listClassName="mt-[8px]" emptyText="아직 공지사항이 없어요" isLinked/>
                    </NewsPostSection>
                    <NewsPostSection title={FormatNoticeType[NoticeType.EVENT]} className="mt-[30.99px]">
                        <NoticePreviewRows params={allTabEventParams} config={quietConfig} source={source} enabled={enabled} listClassName="mt-[10px]" emptyText="아직 이벤트가 없어요" isLinked/>
                    </NewsPostSection>
                </>
            )}

            {selectedType === NoticeType.NOTICE && (
                <>
                    <NewsBanners params={noticeTabBannerParams} config={quietConfig} source={source} enabled={enabled} layout={layout} className={layout.typeTabBannerClassName} hasSkeleton={false}/>
                    <NewsPostSection title={FormatNoticeType[NoticeType.NOTICE]} className={layout.noticeListClassName}>
                        <NewsInfiniteRows form={form} source={source} enabled={enabled} listClassName="mt-[8px]" skeletonRowCount={noticeTabSkeletonRowCount} emptyText="아직 공지사항이 없어요"/>
                    </NewsPostSection>
                </>
            )}

            {selectedType === NoticeType.EVENT && (
                <>
                    <NewsBanners params={eventTabBannerParams} config={quietConfig} source={source} enabled={enabled} layout={layout} className={layout.typeTabBannerClassName}/>
                    <NewsPostSection title={FormatNoticeType[NoticeType.EVENT]} className="mt-[22px]">
                        <NewsInfiniteRows form={form} source={source} enabled={enabled} listClassName="mt-[10px]" skeletonRowCount={eventTabSkeletonRowCount} emptyText="아직 이벤트가 없어요"/>
                    </NewsPostSection>
                </>
            )}
        </>
    );
}

function NewsBanners({params, config, source, enabled, layout, className, hasSkeleton = true}) {
    const {data, isPending, isError} = useNoticesQuery(params, config, source, enabled);

    if (isPending) return hasSkeleton ? <NewsBannerSkeleton className={className}/> : null;

    if (isError) return null;

    if (data.data.length === 0) return null;

    return <NewsBannerSlider banners={data.data.map(notice => toBanner(notice, source))} showIndicators={layout.showBannerIndicators} className={className}/>;
}

function NewsInfiniteRows({form, source, enabled, listClassName, skeletonRowCount, emptyText}) {
    const {data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: [...source.queryKey, form],
        queryFn: ({pageParam}) => source.api.index({...form, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled,
    });

    if (isPending) return <NewsPostRowsSkeleton rowCount={skeletonRowCount} listClassName={listClassName} type={form.type}/>;

    if (isError) return null;

    if (getTotal(data) === 0) return <NoticeEmptyNotice listClassName={listClassName}>{emptyText}</NoticeEmptyNotice>;

    return (
        <>
            <NewsPostRows listClassName={listClassName}>
                <InfiniteList data={data} renderer={notice => <NoticeRow key={notice.id} notice={notice} source={source} isLinked/>}/>
            </NewsPostRows>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}
