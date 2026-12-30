'use client';

import {showAlert, showConfirm} from "@/lib/util/dialog";
import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {bodySmallClassName} from "@/components/owner/ownerClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import ownerInquiriesApi from "@/lib/api/owner/ownerInquiriesApi";
import {FormatInquiryType} from "@/enums/types";
import {formatMonthDayTime, formatReceivedTime, getInquiryAuthorName, getNameInitial, isRejectedWith} from "@/lib/util/utils";
import {showToast} from "@/lib/util/toast";

// 헬스장 문의 내역02_문의 내역에서 선택 or 응답 클릭시(1:2210, 다크 31:34884) 오른쪽의 문의 답변 칸(1:2483, 다크 31:35157)
// 고른 문의: GET /api/owner/inquiries/{inquiry} (14 화면별 API 100). 받기 전에는 이름, 접수 줄, 문의 카드, 답변 칸 자리에 스켈레톤을 두고, 받지 못하면 그 자리를 비운다
//   패널이 닫힌 동안에는 받지 않는다 (isEnabled). 닫히는 동안 두 칸 모습을 남기려고 그려 두는데, 지점을 바꾼 뒤 이전 지점 문의를 다시 받아 거절 알림이 뜨지 않게 한다
//   접수 줄은 '문의 유형 / 청결 · 위생 · 30분 전 접수' (시안 20, 28). 유형은 FormatInquiryType 의 이름으로 통일한다
//   첨부 사진은 사진마다 Figma 첨부 칸 크기(98.59px 정사각형)로 그리고 누르면 새 창에서 사진을 연다. 첨부가 없으면 칸을 그리지 않는다
//   사진 주소는 미디어 저장소(S3)의 다른 호스트라 next/image 최적화 대신 그대로 그린다 (Img 에 width, height, fill 을 주지 않으면 img 다)
// 본문은 칸 폭대로 줄을 바꾼다 (Figma 문구의 줄바꿈은 칸 폭에서 단어 중간에 끊긴 자리였다)
// 빠른 답변 칩은 Figma 연결이 없다. 답변 문구 예시라 누르면 그 문구를 답변 칸에 넣는다
// 답변 전송: PATCH /api/owner/inquiries/{inquiry}/answer (answer, 1000자). 답변을 쓰기 전에는 누를 수 없다 (Figma 시안의 Disabled 모습). 글자는 수정본 대로 Label small SemiBold(12px)다
//   다크 시안 버튼 세트(Action 37)에는 Disabled 변형만 있어서 누를 수 있을 때는 밝은 세트(Leading icon)의 Default 처럼 투명도만 없앤다
//   보내면 패널 목록, 미응답 수, 이 문의와 대시보드 문의 카드, KPI 를 다시 받는다 (대표 웹 문의 쿼리 ['owner', 'inquiries'], 대시보드 KPI ['owner', 'dashboard', 'kpi'] 만)
//   다른 곳에서 먼저 답변해 거절되면 알림 뒤 이 문의를 다시 받아 보낸 답변으로 바꾼다
// 이미 답변한 문의는 빠른 답변과 답변 칸 대신 보낸 답변과 보낸 때를 같은 카드 모양으로 보여 준다 (Figma 에 없음. 이대로 정했다, 사용자 지시 12-01, 확정된 것 대표연동-7 일부). 카드는 답변 칸과 같은 높이까지 늘고 넘치면 답변 글이 안에서 스크롤한다
// 발송 줄의 운영팀 이름은 대표 지금 센터 이름 뒤에 '운영팀' 을 붙이고, 앞 글자 뱃지는 센터명 첫 글자다 (Figma 'S', 헬스장 바꾸기 메뉴와 같은 규칙)

// 빠른 답변 문구. Figma 수정본은 칩 글자가 Label small SemiBold(12px)이고 칩 폭이 글자 양옆 8px(테두리 포함)을 더한 값이라 폭을 고정하지 않는다 (12-10 대조)
const quickReplies = ['확인 후 안내드릴게요', '점검 완료했습니다 🙏', '방문 시 도와드릴게요', '검토 후 반영하겠습니다'];

// 답변 최대 글자 수 (백엔드 Inquiry::ANSWER_MAX_LENGTH)
const answerMaxLength = 1000;

// Figma PROT/Dark/Glass/Surface (아래 그림자와 위쪽 안쪽 밝은 선)
const darkGlassClassName = 'dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]';

// 답변 작성 칸과 보낸 답변 카드의 틀. Figma PROT / Card (Kind=Content 119)
const answerCardClassName = `flex flex-col rounded-[14.452px] border-[1.032px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${darkGlassClassName}`;

// inquiryId: 고른 문의 id (주소의 inquiry_id), isEnabled: 패널이 열려 있는지 (닫힌 동안에는 받지 않는다)
const INQUIRY_ALREADY_ANSWERED_MESSAGE = '이미 답변한 문의입니다.';

export default function InquiryDetail({inquiryId, isEnabled}) {
    const [replyText, setReplyText] = useState('');
    const queryClient = useQueryClient();

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    const {data: inquiry, isLoading} = useQuery({
        queryKey: ['owner', 'inquiries', 'detail', inquiryId],
        queryFn: () => ownerInquiriesApi.show(inquiryId).then(response => response.data.data),
        enabled: isEnabled,
    });
    const isSuccess = inquiry !== undefined;
    const centerQuery = useOwnerCenterQuery();

    // 다시 받을 때까지 끝나지 않아 그동안 답변 전송이 잠긴다
    const answerMutation = useMutation({
        mutationFn: () => ownerInquiriesApi.answer(inquiryId, {answer: replyText.trim()}, {skipAlert: true}),
        onSuccess: () => {
            showToast('답변을 보냈습니다.');
            return Promise.all([
                queryClient.invalidateQueries({queryKey: ['owner', 'inquiries']}),
                queryClient.invalidateQueries({queryKey: ['owner', 'dashboard', 'kpi']}),
            ]);
        },
        onError: async (error) => {
            queryClient.invalidateQueries({queryKey: ['owner', 'inquiries']});
            if (isRejectedWith(error, INQUIRY_ALREADY_ANSWERED_MESSAGE)) {
                const written = replyText.trim();
                const isShow = await showConfirm({title: '다른 관리자가 먼저 답변했습니다', description: '새 답변을 확인한 뒤 추가 안내가 필요한지 살펴보세요.', confirmLabel: '답변 확인', cancelLabel: '작성 내용 복사'});
                if (isShow === false) navigator.clipboard.writeText(written);
            } else if (!(error.response?.status < 500)) {
                const isRetry = await showConfirm({title: '답변을 보내지 못했습니다', description: '작성한 답변은 유지됩니다. 연결 상태를 확인해 주세요.', detail: inquiry && `${authorName} · ${inquiry.title}`, confirmLabel: '다시 보내기', cancelLabel: '답변 수정'});
                if (isRetry) answerMutation.mutate();
            } else showAlert({title: error.response.data.message});
        },
    });

    const isAnswered = isSuccess && inquiry.answered_at !== null;
    const authorName = isSuccess ? getInquiryAuthorName(inquiry) : null;

    return (
        <div className="flex h-full w-[484.36px] flex-none flex-col">
            <div aria-busy={isLoading} className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[var(--prot-color-supporting-fcfcfc)] px-[27.86px] pt-[24.87px] pb-[27.86px] dark:bg-[var(--prot-dark-background-secondary)]">
                {isSuccess ? (
                    <>
                        <p className="ml-[0.39px] truncate text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{authorName}</p>
                        <p title={formatMonthDayTime(inquiry.created_at)} className={`mt-[-0.19px] ml-[0.14px] ${bodySmallClassName} font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                            문의 유형 / {FormatInquiryType[inquiry.type]} · {formatReceivedTime(inquiry.created_at)} 접수
                        </p>

                        {/* PROT / Card (Kind=Content 118). Figma 는 높이를 고정했는데 본문이 API 값이라 내용 높이를 따른다 */}
                        <div className={`mt-[22.32px] rounded-[18.581px] border-[1.032px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pt-[20.54px] pr-[31.22px] pb-[21.12px] pl-[21.11px] drop-shadow-[0px_1.032px_1.032px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] ${darkGlassClassName}`}>
                            <h3 className="text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{inquiry.title}</h3>
                            {/* 본문은 회원이 쓴 글이라 줄바꿈을 살린다 */}
                            <p className={`mt-[16.41px] whitespace-pre-line ${bodySmallClassName} font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{inquiry.description}</p>
                            {inquiry.photo_imgs.length > 0 && (
                                <div className="mt-[23.57px] flex flex-wrap gap-[8px]">
                                    {inquiry.photo_imgs.map(photo => (
                                        <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer" aria-label={`첨부 사진 ${photo.name} 새 창으로 보기`} className="relative size-[98.59px] flex-none overflow-hidden rounded-[12.387px] bg-[var(--prot-color-surface-canvas)] dark:bg-[var(--prot-dark-background-secondary)]">
                                            <Img src={photo.url} className="size-full object-cover" alt=""/>
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                ) : isLoading && (
                    <>
                        {/* 이름 줄 (TitleSmall), 접수 줄 (BodySmall), 문의 카드 자리 */}
                        <div className="flex h-[var(--prot-titlesmall-lineheight)] items-center">
                            <Skeleton className="h-[60%] w-[72px] rounded-[4px]"/>
                        </div>
                        <div className="mt-[-0.19px] flex h-[var(--prot-bodysmall-lineheight)] items-center">
                            <Skeleton className="h-[70%] w-[180px] rounded-[4px]"/>
                        </div>
                        <Skeleton className="mt-[22.32px] h-[160px] rounded-[18.581px]"/>
                    </>
                )}
            </div>

            <div className="flex-none border-t-[0.688px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[27.86px] pt-[15.19px] pb-[19.27px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                {/* 문의를 받기 전에는 답변한 문의인지 몰라 답변 칸 자리(빠른 답변 줄과 답변 칸 높이)에 스켈레톤을 둔다 */}
                {!isSuccess && isLoading && <Skeleton className="h-[229.7px] rounded-[14.452px]"/>}
                {isAnswered && (
                    // 보낸 답변. 답변 칸과 같은 카드 모양에 발송 줄, 보낸 답변, 보낸 때를 둔다
                    <div className={`max-h-[229.7px] ${answerCardClassName} pb-[14.69px]`}>
                        <AnswerSenderRow centerQuery={centerQuery}/>
                        <p className={`mx-[14.69px] mt-[6.11px] min-h-0 flex-1 overflow-y-auto overscroll-contain px-[2.15px] pt-[3px] whitespace-pre-line ${bodySmallClassName} font-normal text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{inquiry.answer}</p>
                        <p className={`mx-[14.69px] mt-[10.72px] px-[2.15px] text-right text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>
                            {formatMonthDayTime(inquiry.answered_at)} 답변
                        </p>
                    </div>
                )}
                {isSuccess && !isAnswered && (
                    <>
                        <div className="ml-[0.14px] flex flex-wrap gap-x-[9px] gap-y-[8.43px]">
                            {quickReplies.map(quickReply => (
                                <button
                                    key={quickReply}
                                    type="button"
                                    onClick={() => setReplyText(quickReply)}
                                    className="flex h-[32px] flex-none cursor-pointer items-center justify-center rounded-[8.258px] border-[1.032px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[6.968px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap text-[color:var(--prot-light-text-secondary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-secondary)]"
                                >
                                    {quickReply}
                                </button>
                            ))}
                        </div>

                        {/* 답변 작성 칸 */}
                        <form onSubmit={event => event.preventDefault()} className={`mt-[10.72px] h-[178.445px] ${answerCardClassName}`}>
                            <AnswerSenderRow centerQuery={centerQuery}/>
                            <textarea
                                value={replyText}
                                onChange={event => setReplyText(event.target.value)}
                                maxLength={answerMaxLength}
                                aria-label={`${authorName}님께 보낼 답변`}
                                placeholder={`${authorName}님께 보낼 답변을 작성하세요…`}
                                className={`mx-[14.69px] mt-[6.11px] h-[76.283px] flex-none resize-none bg-transparent px-[2.15px] pt-[3px] ${bodySmallClassName} font-normal text-[color:var(--prot-color-text-primary)] outline-none placeholder:text-[color:var(--prot-color-supporting-757575)] dark:text-[color:var(--prot-dark-text-primary)] dark:placeholder:text-[color:var(--prot-dark-text-secondary)]`}
                            />
                            {/* 실패해도 입력한 답변은 남는다 (Figma '문의 답변 / 전송 중, 전송 실패') */}
                            {answerMutation.isPending && <p role="status" className={`mx-[14.69px] ${bodySmallClassName}`}>회원에게 답변을 보내고 있습니다.</p>}
                            {answerMutation.isError && <p role="alert" className={`mx-[14.69px] font-semibold text-[#E25241] ${bodySmallClassName}`}>전송 실패 · 답변을 다시 보내 주세요</p>}
                            <button
                                type="button"
                                onClick={() => answerMutation.mutate()}
                                disabled={!replyText.trim() || answerMutation.isPending}
                                className="mt-[10.72px] mr-[14.69px] flex h-[40.722px] w-[110.399px] flex-none cursor-pointer items-center justify-center gap-[6.123px] self-end rounded-[10.323px] bg-[var(--prot-color-brand-primary)] px-[16px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_4.129px_6.194px_rgba(245,67,54,0.2)] disabled:cursor-default disabled:opacity-40 dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none dark:disabled:opacity-45"
                            >
                                {answerMutation.isPending ? '전송 중' : answerMutation.isError ? '다시 전송' : '답변 전송'}
                                <ThemeImg className="h-[18.218px] w-[17.961px] flex-none" src="/images/owner-dashboard/icon_send.svg" darkSrc="/images/owner-dashboard/icon_send_dark.svg" width={18} height={18} alt=""/>
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}

// 답변 칸과 보낸 답변 카드 위의 발송 줄 'S {센터 이름} 운영팀 발송'. 센터를 받기 전에는 글자 자리에 스켈레톤을 둔다
function AnswerSenderRow({centerQuery}) {
    return (
        <div className="flex flex-none items-start">
            <span className="mt-[13.58px] ml-[15.13px] flex size-[16.426px] flex-none items-center justify-center rounded-[4.521px] bg-[var(--prot-color-surface-brand-subtle)] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] font-extrabold text-[color:var(--prot-color-text-accent-contrast)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]">
                {centerQuery.isSuccess ? getNameInitial(centerQuery.data.name) : ''}
            </span>
            {centerQuery.isSuccess ? (
                // 센터 이름은 API 값이라 길면 한 줄로 자른다
                <p className={`mt-[9.9px] ml-[4.56px] min-w-0 truncate pr-[14.69px] ${bodySmallClassName} font-bold text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{centerQuery.data.name} 운영팀 발송</p>
            ) : (
                <div className="mt-[9.9px] ml-[4.56px] flex h-[var(--prot-bodysmall-lineheight)] items-center">
                    <Skeleton className="h-[70%] w-[140px] rounded-[4px]"/>
                </div>
            )}
        </div>
    );
}
