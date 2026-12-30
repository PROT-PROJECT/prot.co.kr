'use client';

import "@/public/css/quill.css";
import {useQuery} from "@tanstack/react-query";
import {useRouter} from "next/navigation";
import Link from "next/link";
import Img from "@/components/Img";
import EditorContent from "@/components/EditorContent";
import EmptyNotice from "@/components/app/EmptyNotice";
import {NewsBannerCard} from "@/components/app/NewsBanner";
import {bottomButtonBarClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import {NoticeType} from "@/enums/types";
import Skeleton from "@/components/app/Skeleton";
import {StateModal} from "@/components/app/FlowScreen";
import {NewsPostHeading, NewsPostHeadingSkeleton, NewsPostLayout, newsPostBodyClassName, noticeBodyClassName} from "@/components/app/NewsPostDetail";
import useGoBack from "@/hooks/useGoBack";
import {noticeSources} from "@/lib/api/noticeSources";
import {SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG} from "@/lib/util/constants";
import {formatDate, formatMonthDay, isNotFoundError} from "@/lib/util/utils";

/*
 * 두 앱의 게시글 (13 화면별 API 33 회원앱 GET /api/notices/{notice}, 75 트레이너앱 GET /api/trainer/notices/{notice}). variant('user', 'trainer')로 받는 곳(noticeSources)을 고르고 분류 뱃지, 게시일, 제목, 첨부 사진, 본문을 그린다
 * 게시일(2026.05.01)은 게시 시각(published_at)이다. 볼 수 없는 글(다른 센터, 게시중이 아닌 글, 노출 대상이 아닌 글)은 서버 문구('볼 수 없는 게시글입니다.')를 axiosInstance 가 알림으로 띄운다
 * 지운 글(404)은 다시시도 화면으로 보내지 않고 이 화면에 삭제된 게시글이라고 안내한다 (skipNotFoundPage). 알림 목록과 푸시는 지운 글도 이 화면을 연다
 *   시안의 안내 창(회원 "알림 / 게시물 만료", 트레이너 "소식 / 삭제된 글")을 띄운다
 * 본문은 대표가 에디터로 쓴 HTML 이라 EditorContent 가 허용한 태그만 남겨 그린다 (13 프론트 연동 5). 에디터 글 모양이 그대로 보이게 에디터 스타일(quill.css)을 같이 불러온다
 * 문단 모양(문단 사이 20px, 서식 H1, H2, 링크)은 대표 웹 미리보기와 같은 noticeBodyClassName 이다 (NewsPostDetail)
 * 사진은 Figma 공지 이미지 자리(1장)에 첨부 순서대로 쌓는다. 사진 비율이 글마다 달라 높이를 고정하지 않는다 (여러 장일 때 모습과 사진 사이 간격 12px 는 Figma 에 없어 정했다, 사용자 지시 11-26)
 * 대표가 글을 고쳐도 이 기기에서 무효화할 쿼리가 없어 기본 staleTime(30초)을 따른다
 */
const imageListClassName = 'mt-[17.543px] flex flex-col gap-[12px]';

const bodyClassName = `mt-[20.59px] ${newsPostBodyClassName} ${noticeBodyClassName}`;

// noticeId: 주소의 게시글 id, variant: 'user', 'trainer'
// enabled: 부를 수 있는지 (트레이너앱은 지금 센터를 서버 값으로 맞춘 뒤에 부른다). 부르기 전에는 글 자리를 그린다
export default function NewsNoticePost({noticeId, variant, enabled = true}) {
    const source = noticeSources[variant];
    const {data: notice, isPending, isError, error} = useQuery({
        queryKey: [...source.queryKey, noticeId],
        queryFn: () => source.api.show(noticeId, {}, SKIP_NOT_FOUND_PAGE_REQUEST_CONFIG).then(response => response.data.data),
        enabled,
    });
    const isDeleted = isError && isNotFoundError(error);
    const router = useRouter();
    const goBack = useGoBack(source.newsHref);
    const goNews = () => router.replace(source.newsHref);

    return (
        <NewsPostLayout fallbackHref={source.newsHref}>
            {isPending && <NewsNoticePostSkeleton/>}

            {/* 지운 글은 시안의 안내 창을 띄운다. 창 뒤에는 한 줄 안내를 남긴다 */}
            {isDeleted && <EmptyNotice className="mt-[24px]">삭제된 게시글이에요</EmptyNotice>}
            {variant === 'trainer' ? (
                <StateModal isOpen={isDeleted} onClose={goBack} title="게시글을 볼 수 없어요" confirmLabel="소식 목록으로" onConfirm={goNews} isStacked>삭제되었거나 공개가 끝난 글이에요. 다른 소식을 확인해 주세요.</StateModal>
            ) : (
                <StateModal isOpen={isDeleted} onClose={goBack} title="지금은 볼 수 없는 소식이에요" cancelLabel="닫기" onCancel={goBack} confirmLabel="소식 보기" onConfirm={goNews}>게시물이 삭제됐거나 기간이 지났어요.<br/>새로 올라온 센터 소식을 확인해 보세요.</StateModal>
            )}

            {/* 다른 실패 문구는 axiosInstance 가 알림으로 띄운다 */}
            {!isPending && !isError && (
                <>
                    <NewsPostHeading type={notice.type} date={formatDate(notice.published_at, '.')} title={notice.title}/>

                    {/* 끝나는 날이 있는 이벤트 글에 사진이 없으면 배너 카드를 그린다 (Figma 센터 이벤트 / 진행 중) */}
                    {variant === 'user' && notice.type === NoticeType.EVENT && notice.ended_on !== null && notice.imgs.length === 0 && (
                        <div className={imageListClassName}>
                            <NewsBannerCard banner={{href: `/news/${notice.id}`, label: 'EVENT', title: notice.title, period: `~ ${formatMonthDay(notice.ended_on)}까지`, imgUrl: null}}/>
                        </div>
                    )}

                    {/* 첨부 사진이 없는 글은 사진 자리를 그리지 않는다. 여러 장이면 Figma 공지 이미지 자리(1장)에 원래 비율로 첨부 순서대로 쌓는다 (사용자 지시 11-26, 정해야할것 확정된 것 연동-33 일부) */}
                    {notice.imgs.length > 0 && (
                        <ul className={imageListClassName}>
                            {notice.imgs.map(img => (
                                <li key={img.id}>
                                    <Img src={img.url} alt="" className="w-full rounded-[27.614px]"/>
                                </li>
                            ))}
                        </ul>
                    )}

                    {/* 본문은 길게 눌러 선택할 수 있다 (AppFrame 은 글자 선택을 막는다) */}
                    <div className={`select-text ${bodyClassName}`}>
                        <EditorContent description={notice.description}/>
                    </div>

                    {/* 회원앱 이벤트 글은 아래에 상담 신청 버튼을 둔다 (Figma 센터 이벤트 / 진행 중). 게시가 끝난 글은 서버가 열어 주지 않는다 */}
                    {variant === 'user' && notice.type === NoticeType.EVENT && (
                        <>
                            <div aria-hidden="true" className="h-[120px]"/>
                            <div className={bottomButtonBarClassName}>
                                <Link href="/pt/consult" className={`h-[52px] w-full ${primaryButtonClassName}`}>센터 상담 신청</Link>
                            </div>
                        </>
                    )}
                </>
            )}
        </NewsPostLayout>
    );
}

// 글을 받기 전 자리. 제목 줄, Figma 공지 이미지 자리(1장, 199.991px), 본문 한 줄(16px, 줄 24px)을 그린다
// 사진 유무와 높이는 글마다 달라서 Figma 예시 모양(사진 1장)으로 그린다. 사진이 없거나 비율이 다른 글은 로딩 뒤 본문 자리가 달라진다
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
