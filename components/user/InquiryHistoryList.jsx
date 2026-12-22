'use client';

import {useInfiniteQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import InfiniteList from "@/components/InfiniteList";
import InfinitePagination from "@/components/InfinitePagination";
import {EmptyNoticeWithLink} from "@/components/app/EmptyNoticeLink";
import Skeleton from "@/components/app/Skeleton";
import {InquiryStatus} from "@/enums/statuses";
import {FormatInquiryType} from "@/enums/types";
import inquiriesApi from "@/lib/api/inquiriesApi";
import {formatDate, getNextPageParam, getTotal} from "@/lib/util/utils";

// 문의내역(1:5440) 카드 목록 (GET /api/inquiries, 무한스크롤). 지금 센터만이 아니라 이어진 모든 센터에 접수한 내 문의가 최근 것부터 나온다 (14)
// 카드: 유형 FormatInquiryType(type), 제목 title, 내용 description, 날짜 created_at, 답변 카드와 운영팀이 확인하고 있어요 줄은 status 로 나눈다 (14 프론트 연동 때 바꿀 것)
// 문의 날짜와 답변 날짜는 YYYY-MM-DD 로 쓴다 (사용자 지시 11-25. 처음에는 'M월 D일' 이었다)
// 답변 카드 제목 줄은 왼쪽에 '운영팀 답변', 오른쪽 끝에 answered_at 날짜를 구분자 없이 둔다 (사용자 지시 11-25. Figma 는 제목과 날짜를 가운뎃점으로 이은 한 줄이고 처음에는 쉼표로 이었다)
// 답변이 있는 카드가 Figma 에 두 모양(첫 카드 Content 35, 셋째 카드 Content 37)으로 그려져 있어서 첫 카드 모양으로 통일했다
// (셋째 카드는 답변 화살표가 15px 상자에 크게 그려져 있고 답변 글자가 8px 더 오른쪽에서 시작한다)
// 첨부한 사진(photo_imgs)은 Figma 카드에 자리가 없어 문의 날짜 위에 문의 화면 첨부 칸과 같은 크기, 모서리로 그리고 누르면 원본을 연다 (메시지 사진과 같다, 사용자 지시 11-25). 첨부가 없으면 그리지 않는다
// 사진 주소는 미디어 저장소(S3)의 다른 호스트라 next/image 최적화 대신 그대로 그린다 (Img 에 width, height, fill 을 주지 않으면 img 다)
// 익명으로 접수했는지는 카드에 표시하지 않는다 (사용자 지시 11-25. Figma 카드에도 자리가 없다)
// 문의를 접수하면 InquiryForm 이 ['inquiries', 'index'] 를 무효화한다
// 문의가 없으면 안내 아래에 문의/건의(/mypage/inquiry)로 가는 문의하기 링크를 둔다 (Figma 에 없음, 사용자 지시 12-11)

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const tertiaryTextClassName = 'text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const listClassName = 'mt-[16.15px] flex flex-col gap-[8px]';

// PROT / Card (Kind=Content 35, 36). 다크 시안은 위쪽 안에 흰 5% 1px 선(inset 그림자)이 있고 그림자가 더 진하다
const cardClassName = 'rounded-[var(--prot-shared-cornerradius-17-338899612426758,17.339px)] border-[0.963px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[15.46px] pr-[15.12px] pl-[15.69px] drop-shadow-[0px_0.963px_0.963px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// 문의 유형 뱃지. 문의 유형은 바뀔 수 있는 값이라 폭을 고정하지 않는다. Figma 는 글자가 상자 안쪽 5.95px 에 있다 (건의사항만 6.48px)
const typeBadgeClassName = 'flex h-[20.942px] w-fit max-w-full items-center rounded-[var(--prot-shared-cornerradius-7-706177234649658,7.706px)] px-[5.95px] py-[1.471px]';

// 첨부 사진 줄과 사진 칸 (문의 화면 InquiryForm 의 사진 칸과 같은 크기, 모서리)
const photoListClassName = 'mt-[10px] flex flex-wrap gap-[8px]';

const photoBoxClassName = 'block size-[73.999px] overflow-clip rounded-[11.559px] bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]';

const dateRowClassName = 'mt-[6.64px] flex items-start';

// 답변 카드와 운영팀이 확인하고 있어요 줄
const answerBoxClassName = 'mt-[14.85px] mb-[15.03px] ml-[0.35px] flex items-start rounded-[var(--prot-shared-cornerradius-11-559266090393066,11.559px)] bg-[var(--prot-color-surface-canvas)] pt-[11.5px] pr-[16px] pb-[24px] pl-[13.65px] dark:bg-[var(--prot-dark-background-secondary)]';

const answerTextClassName = 'mt-[0.5px] ml-[10.007px] min-w-0 flex-1';

const pendingRowClassName = 'mt-[11.36px] mb-[9.597px] flex items-start';

const answerTitle = '운영팀 답변';

// 첫 화면에 보이는 카드 모양 (Figma 카드 3장: 답변완료, 확인중, 답변완료)
const skeletonCardStatuses = [InquiryStatus.ANSWERED, InquiryStatus.PENDING, InquiryStatus.ANSWERED];

function ClockIcon() {
    return <ThemeImg className="mt-[3.36px] flex-none" src="/images/user-mypage-inquiry/icon_clock.svg" darkSrc="/images/user-mypage-inquiry/icon_clock_dark.svg" width={13.0042} height={13.0042} alt=""/>;
}

// 답변 화살표는 다크 시안에서도 같은 그림이라 다크 파일이 없다
function AnswerIcon() {
    return <Img className="flex-none" src="/images/user-mypage-inquiry/icon_answer.svg" width={7.26307} height={15.9895} alt=""/>;
}

export default function InquiryHistoryList() {
    const {data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage} = useInfiniteQuery({
        queryKey: ['inquiries', 'index'],
        queryFn: ({pageParam}) => inquiriesApi.index({page: pageParam}).then(response => response.data),
        initialPageParam: 1,
        getNextPageParam,
    });

    if (isLoading) return <InquiryHistoryListSkeleton/>;

    // 실패 문구는 axiosInstance 가 알림이나 오류 화면으로 띄운다
    if (isError) return null;

    if (getTotal(data) === 0) {
        return <EmptyNoticeWithLink className="mt-[16.15px]" notice="아직 문의 내역이 없어요" href="/mypage/inquiry" linkLabel="문의하기" isCentered/>;
    }

    return (
        <>
            <ul className={listClassName}>
                <InfiniteList data={data} renderer={inquiry => <InquiryCard key={inquiry.id} inquiry={inquiry}/>}/>
            </ul>
            <InfinitePagination hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} fetchNextPage={fetchNextPage}/>
        </>
    );
}

function InquiryCard({inquiry}) {
    return (
        <li className={cardClassName}>
            <span className={`${typeBadgeClassName} bg-[var(--prot-color-supporting-edede9)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                <span className={`truncate font-bold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${secondaryTextClassName}`}>{FormatInquiryType[inquiry.type]}</span>
            </span>
            {/* 제목, 내용, 답변은 입력값이라 길면 줄을 바꾼다 (띄어쓰기 없는 긴 글자도 카드 안에서 바꾼다). 내용과 답변은 길게 눌러 선택할 수 있다 (AppFrame 은 글자 선택을 막는다) */}
            <p className={`mt-[7px] wrap-anywhere font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{inquiry.title}</p>
            <p className={`mt-[3.14px] wrap-anywhere whitespace-pre-line font-normal select-text ${bodySmallClassName} ${secondaryTextClassName}`}>{inquiry.description}</p>
            {inquiry.photo_imgs.length > 0 && (
                <ul className={photoListClassName}>
                    {inquiry.photo_imgs.map(photo => (
                        <li key={photo.id} className="flex-none">
                            <a href={photo.url} target="_blank" rel="noreferrer" aria-label="첨부 사진 원본 보기" className={photoBoxClassName}>
                                <Img src={photo.url} alt="" className="size-full object-cover"/>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
            <p className={dateRowClassName}>
                <ClockIcon/>
                <span className={`ml-[5px] font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] ${tertiaryTextClassName}`}>{formatDate(inquiry.created_at)}</span>
            </p>

            {inquiry.status === InquiryStatus.ANSWERED ? (
                <div className={answerBoxClassName}>
                    <AnswerIcon/>
                    <div className={answerTextClassName}>
                        <p className={`flex items-start justify-between gap-[8px] font-bold ${bodySmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}>
                            <span className="min-w-0">{answerTitle}</span>
                            <span className="flex-none whitespace-nowrap">{formatDate(inquiry.answered_at)}</span>
                        </p>
                        <p className={`mt-[8px] wrap-anywhere whitespace-pre-line font-normal select-text ${bodySmallClassName} ${secondaryTextClassName}`}>{inquiry.answer}</p>
                    </div>
                </div>
            ) : (
                <p className={pendingRowClassName}>
                    <span className="mt-[7.43px] size-[6.001px] flex-none rounded-[var(--prot-shared-cornerradius-3-005409002304077,3.005px)] bg-[var(--prot-color-supporting-e0930b)] dark:bg-[var(--prot-dark-brand-primary)]"/>
                    <span className={`ml-[6px] font-normal ${bodySmallClassName} ${tertiaryTextClassName}`}>운영팀이 확인하고 있어요</span>
                </p>
            )}
        </li>
    );
}

// 목록을 받기 전 카드 3장. 시계, 답변 화살표 아이콘은 그대로 두고 유형 뱃지는 뱃지째로, 제목(16px, 줄 24px), 내용, 답변(14px, 줄 20px), 날짜(12px, 줄 18px)는 막대로 그린다
// 답변 카드와 확인중 줄은 상태에 따라 갈려서 Figma 카드 순서(답변완료, 확인중, 답변완료) 모양으로 그린다. 여러 줄 글은 한 줄 기준이다
function InquiryHistoryListSkeleton() {
    return (
        <ul aria-busy="true" className={listClassName}>
            {skeletonCardStatuses.map((status, index) => (
                // 막대끼리 위아래 여백이 겹치지 않게(margin collapsing) flex 로 쌓는다
                <li key={index} className={`flex flex-col ${cardClassName}`}>
                    <Skeleton className="h-[20.942px] w-[64px] rounded-[var(--prot-shared-cornerradius-7-706177234649658,7.706px)]"/>
                    <Skeleton className="mt-[11px] mb-[4px] h-[16px] w-[200px] max-w-full rounded-[4px]"/>
                    <Skeleton className="mt-[6.14px] mb-[3px] h-[14px] w-[240px] max-w-full rounded-[4px]"/>
                    {/* Skeleton 이 div 라 p 대신 div 로 감싼다 (p 안의 div 는 브라우저가 p 를 먼저 닫아 hydration 오류가 난다) */}
                    <div className={dateRowClassName}>
                        <ClockIcon/>
                        <Skeleton className="my-[3px] ml-[5px] h-[12px] w-[64px] rounded-[4px]"/>
                    </div>

                    {status === InquiryStatus.ANSWERED ? (
                        <div className={answerBoxClassName}>
                            <AnswerIcon/>
                            <div className={`flex flex-col ${answerTextClassName}`}>
                                {/* 왼쪽 '운영팀 답변', 오른쪽 끝 답변 날짜 */}
                                <div className="flex justify-between gap-[8px]">
                                    <Skeleton className="my-[3px] h-[14px] w-[72px] rounded-[4px]"/>
                                    <Skeleton className="my-[3px] h-[14px] w-[76px] rounded-[4px]"/>
                                </div>
                                <Skeleton className="mt-[11px] mb-[3px] h-[14px] w-[220px] max-w-full rounded-[4px]"/>
                            </div>
                        </div>
                    ) : (
                        <div className={pendingRowClassName}>
                            <Skeleton className="my-[3px] h-[14px] w-[150px] rounded-[4px]"/>
                        </div>
                    )}
                </li>
            ))}
        </ul>
    );
}
