'use client';

import EmptyNotice from "@/components/app/EmptyNotice";
import PostRow from "@/components/app/PostRow";
import {NewsPostRows, NewsPostRowsSkeleton} from "@/components/app/NewsPostList";
import useNoticesQuery from "@/hooks/useNoticesQuery";
import {noticeSources} from "@/lib/api/noticeSources";
import {formatMonthDay} from "@/lib/util/utils";

// 공지, 이벤트 게시글 행 목록. 회원앱 홈 공지 2행(HomeNotices)과 두 앱의 소식(NewsNoticeBoard)이 같이 쓴다
// 행 모양은 PostRow, 목록 틀은 NewsPostRows 다. 어느 앱의 글인지는 source(noticeSources.user, noticeSources.trainer)로 받는다

// 게시글 행. 날짜(5월 1일)는 게시 시각(published_at)이다
// isLinked: 누르면 게시글 상세({source.newsHref}/{id})로 가는지 (회원앱 홈과 소식이 연결한다)
export function NoticeRow({notice, isLinked, source = noticeSources.user, isStacked = false}) {
    return (
        <li>
            <PostRow post={{type: notice.type, title: notice.title, date: formatMonthDay(notice.published_at)}} href={isLinked ? `${source.newsHref}/${notice.id}` : undefined} isStacked={isStacked}/>
        </li>
    );
}

// 글이 없을 때 목록 자리의 안내 한 줄. listClassName: 목록 위 간격 (목록과 같은 자리에 둔다)
export function NoticeEmptyNotice({listClassName, children}) {
    return <EmptyNotice className={`${listClassName} px-[10px]`}>{children}</EmptyNotice>;
}

// 앞쪽 몇 개(params.per_page 만큼)만 그리는 목록
// params: 목록 조건 (useNoticesQuery), config: axios 설정, listClassName: 목록 위 간격, emptyText: 글이 없을 때 안내, isLinked: NoticeRow
// source: 받는 곳 (noticeSources), enabled: 부를 수 있는지 (트레이너앱은 지금 센터를 확인한 뒤에 부른다). 부르기 전에도 자리를 그린다
// serverQuery: 서버 컴포넌트가 미리 받은 응답 본문과 받은 시각 (회원 홈 SSR). 서버에서 받지 않았으면 null 이라 브라우저에서 받는다
export default function NoticePreviewRows({params, config, listClassName, emptyText, isLinked = false, source = noticeSources.user, enabled = true, serverQuery = null}) {
    const {data, isPending, isError} = useNoticesQuery(params, config, source, enabled, serverQuery);

    if (isPending) return <NewsPostRowsSkeleton rowCount={params.per_page} listClassName={listClassName} type={params.type}/>;

    // 실패 문구는 axiosInstance 가 알림으로 띄운다. 회원앱에서 선택한 헬스장이 없다는 거절은 CenterGuard 가 내 정보를 다시 받은 뒤 띄우거나 센터 선택으로 보낸다
    if (isError) return null;

    if (data.data.length === 0) return <NoticeEmptyNotice listClassName={listClassName}>{emptyText}</NoticeEmptyNotice>;

    return (
        <NewsPostRows listClassName={listClassName}>
            {data.data.map(notice => <NoticeRow key={notice.id} notice={notice} isLinked={isLinked} source={source}/>)}
        </NewsPostRows>
    );
}
