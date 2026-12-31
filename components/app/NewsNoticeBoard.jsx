'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import {parseAsString, useQueryState} from "nuqs";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import {NewsBannerSkeleton, NewsBannerSlider} from "@/components/app/NewsBanner";
import {FAQ_TAB, NewsTabList, newsLayouts, useNewsTab} from "@/components/app/NewsBoard";
import NewsFaq from "@/components/app/NewsFaq";
import {NewsPostRows, NewsPostRowsSkeleton, NewsPostSection} from "@/components/app/NewsPostList";
import NewsSearchPanel from "@/components/app/NewsSearchPanel";
import {NoticeEmptyNotice, NoticeRow} from "@/components/app/NoticeRows";
import useNoticesQuery from "@/hooks/useNoticesQuery";
import {noticeSources} from "@/lib/api/noticeSources";
import {FormatNoticeType, NoticeType} from "@/enums/types";
import {formatMonthDay, getNextPageParam, getTotal} from "@/lib/util/utils";

/*
 * 두 앱 소식의 탭과 탭별 내용 (13 화면별 API 32 회원앱 GET /api/notices, 74 트레이너앱 GET /api/trainer/notices). 지금 센터의 게시중 글 가운데 노출 대상이 맞는 글이 게시 시각 역순으로 온다
 * 앱마다 탭 줄과 내용 자리(newsLayouts), 받는 곳(noticeSources)만 다르고 조건은 같다 (variant: 'user', 'trainer')
 * 전체 탭: 배너 is_banner=1, 공지 3개 type=NOTICE&per_page=3, 이벤트 2개 type=EVENT&per_page=2 (useNoticesQuery, 회원 홈 공지 2행과 같은 행 목록 NoticePreviewRows)
 * 공지사항, 이벤트 탭: 주소의 form({word, type})을 그대로 목록 API 에 넘겨 무한 스크롤로 받는다. 배너는 그 탭 종류의 배너 글만 받는다 (is_banner=1&type=NOTICE, is_banner=1&type=EVENT)
 *   공지사항 탭 배너는 Figma 공지사항 탭(1:4984)에 없지만, 공지도 배너로 올릴 수 있어 이벤트 탭처럼 위에 띄운다 (사용자 지시 11-26). 공지 배너가 없으면 Figma 대로 목록만 그린다
 * enabled: 부를 수 있는지. 트레이너앱은 지금 센터를 서버 값으로 맞춘 뒤에 부르고(useTrainerCenterStatus), 그 전에는 목록 자리를 그린다
 * 한 화면의 쿼리가 모두 같은 API 라 거절 조건(선택한 헬스장이 없습니다.)이 같다. 실패 알림이 겹치지 않게 탭마다 목록 하나만 알림을 띄운다
 * 대표가 글을 올려도 이 기기에서 무효화할 쿼리가 없어 기본 staleTime(30초)을 따른다 (13)
 */
const allTabBannerParams = {is_banner: 1};
const allTabParams = {};
const noticeTabBannerParams = {is_banner: 1, type: NoticeType.NOTICE};
const eventTabBannerParams = {is_banner: 1, type: NoticeType.EVENT};

// 같은 화면의 다른 쿼리가 실패 알림을 띄우는 쿼리에 준다
const quietConfig = {skipAlert: true};

// 무한 목록의 받기 전 행 수. 첫 화면(390x844)에 보이는 만큼이다 (공지사항 탭 10행, 이벤트 탭은 배너 아래 7행)
const allTabSkeletonRowCount = 5;
const noticeTabSkeletonRowCount = 10;
const eventTabSkeletonRowCount = 7;

// 배너 기간 줄 (~ 5월 31일까지). 기간 끝(ended_on)이 없는 글은 기간 줄을 그리지 않는다
const formatBannerPeriod = (endedOn) => (endedOn === null ? null : `~ ${formatMonthDay(endedOn)}까지`);

// 배너 레이블은 Figma 처럼 공지 종류 값(EVENT, NOTICE)을 그대로 쓴다 (13 프론트 연동 8). Figma 에는 이벤트 배너만 있어 공지 배너의 'NOTICE' 는 정한 값이다 (사용자 지시 11-26)
// 누르면 그 글의 게시글 상세로 가고, 첨부 이미지가 있으면 첫 장을 배경으로 깐다 (사용자 지시 11-26, 정해야할것 확정된 것 연동-33 일부)
const toBanner = (notice, source) => ({
    id: notice.id,
    href: `${source.newsHref}/${notice.id}`,
    label: notice.type,
    title: notice.title,
    period: formatBannerPeriod(notice.ended_on),
    imgUrl: notice.imgs.length > 0 ? notice.imgs[0].url : null,
});

export default function NewsNoticeBoard({variant, enabled = true}) {
    const {form, selectedType, selectTab} = useNewsTab(variant);
    const layout = newsLayouts[variant];
    const source = noticeSources[variant];
    const [searchWord, setSearchWord] = useQueryState('search_word', parseAsString);

    // 검색 중이면 탭과 목록 자리에 검색칸과 결과를 그린다. [전체 소식 보기] 는 전체 탭으로 돌아간다
    if (searchWord !== null) {
        const showAll = () => {
            setSearchWord(null);
            selectTab('');
        };

        return <NewsSearchPanel variant={variant} searchWord={searchWord} onSearchWordChange={setSearchWord} onClose={() => setSearchWord(null)} onShowAll={showAll} enabled={enabled}/>;
    }

    return (
        <>
            <NewsTabList variant={variant} selectedType={selectedType} onSelectTab={selectTab}/>

            {selectedType === '' && (
                <>
                    <NewsBanners params={allTabBannerParams} config={quietConfig} source={source} enabled={enabled} layout={layout} className={layout.allBannerClassName}/>
                    {/* 전체 탭은 시안(소식 / 전체)대로 공지와 이벤트를 게시 시각 순으로 한 목록에 보인다. 행은 두 줄이다 */}
                    <NewsPostSection title="최근 소식" className="mt-[20px]">
                        <NewsInfiniteRows form={allTabParams} source={source} enabled={enabled} listClassName="mt-[8px]" skeletonRowCount={allTabSkeletonRowCount} emptyText="아직 소식이 없어요" isStacked/>
                    </NewsPostSection>
                </>
            )}

            {selectedType === FAQ_TAB && <NewsFaq/>}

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

// 상단 배너 글. 센터마다 배너는 최대 3개라 한 페이지로 받는다 (13-D)
// hasSkeleton: 받는 동안 배너 자리를 그릴지. 공지사항 탭은 Figma 에 배너 자리가 없는 화면이라, 공지 배너가 없을 때 자리를 그렸다가 비워 목록이 위로 튀지 않게 그리지 않는다
//   대신 공지 배너가 있는데 배너 응답이 목록보다 늦게 오면 목록이 배너만큼 아래로 밀린다
function NewsBanners({params, config, source, enabled, layout, className, hasSkeleton = true}) {
    const {data, isPending, isError} = useNoticesQuery(params, config, source, enabled);

    if (isPending) return hasSkeleton ? <NewsBannerSkeleton className={className}/> : null;

    if (isError) return null;

    // 배너로 올린 글이 없으면 배너 자리를 비우고 다음 목록을 올려 그린다
    if (data.data.length === 0) return null;

    return <NewsBannerSlider banners={data.data.map(notice => toBanner(notice, source))} showIndicators={layout.showBannerIndicators} className={className}/>;
}

// 공지사항, 이벤트 탭 목록 (무한 스크롤)
function NewsInfiniteRows({form, source, enabled, listClassName, skeletonRowCount, emptyText, isStacked = false}) {
    const {data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: [...source.queryKey, form],
        queryFn: ({pageParam}) => source.api.index({...form, page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
        enabled,
    });

    if (isPending) return <NewsPostRowsSkeleton rowCount={skeletonRowCount} listClassName={listClassName} type={form.type} isStacked={isStacked}/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 회원앱에서 선택한 헬스장이 없다는 거절은 CenterGuard 가 내 정보를 다시 받은 뒤 띄우거나 센터 선택으로 보낸다
    if (isError) return null;

    if (getTotal(data) === 0) return <NoticeEmptyNotice listClassName={listClassName}>{emptyText}</NoticeEmptyNotice>;

    return (
        <>
            <NewsPostRows listClassName={listClassName}>
                <InfiniteList data={data} renderer={notice => <NoticeRow key={notice.id} notice={notice} source={source} isLinked isStacked={isStacked}/>}/>
            </NewsPostRows>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}
