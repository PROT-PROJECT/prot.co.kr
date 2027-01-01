'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import BackButton from "@/components/app/BackButton";
import ContentPolicy, {CONTENT_POLICY_TITLE} from "@/components/app/ContentPolicy";
import {flowBoxClassName, flowPrimaryClassName, flowSecondaryClassName, flowSubClassName} from "@/components/app/FlowScreen";
import PolicyOverlay from "@/components/app/PolicyOverlay";
import ReasonRadioGroup from "@/components/app/ReasonRadioGroup";
import {labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import TitledBottomSheet from "@/components/trainer/TitledBottomSheet";
import TrainerReportGuideSheet from "@/components/trainer/TrainerReportGuideSheet";
import {FormatConversationReportReason, FormatMessageType, getReportReceivedText, MessageType} from "@/enums/types";
import {getLatestMessagesQueryKey, getTrainerConversationQueryKey} from "@/hooks/useConversationQueries";
import trainerConversationsApi from "@/lib/api/trainer/trainerConversationsApi";
import {showAlert, showConfirm} from "@/lib/util/dialog";
import {formatMonthDay, formatTime} from "@/lib/util/utils";

// 트레이너앱 '대화 신고' 전체 화면 (Figma 2186:60357). 구간 고르기와 유형 고르기 시트는 시안이 없어 트레이너앱 시트 틀을 쓴다

const cardButtonClassName = `${flowBoxClassName} block w-full cursor-pointer text-left`;
const detailMaxLength = 1000;

const formatRange = (messages) => {
    const first = messages[0];
    const last = messages[messages.length - 1];
    const day = (message) => formatMonthDay(message.created_at);
    const end = day(first) === day(last) ? formatTime(last.created_at) : `${day(last)} ${formatTime(last.created_at)}`;

    return `${day(first)} ${formatTime(first.created_at)}–${end} · 메시지 ${messages.length}개`;
};

function PickerCard({title, action, onClick, children}) {
    return (
        <button type="button" aria-haspopup="dialog" onClick={onClick} className={cardButtonClassName}>
            <span className="flex items-center justify-between gap-[12px]">
                <span className="font-extrabold">{title}</span>
                <span className="font-bold">{action} ›</span>
            </span>
            <span className={`mt-[4px] block break-keep ${flowSubClassName}`}>{children}</span>
        </button>
    );
}

// 메시지를 눌러 시작을 고르고, 한 번 더 눌러 끝을 고른다. ends 는 [처음 id, 마지막 id] (한 개만 골랐으면 같다)
function RangeSheet({isOpen, onClose, messages, ends, onChange, hasNextPage, isFetchingNextPage, fetchNextPage}) {
    const handleClick = (id) => {
        const isSingle = ends !== null && ends[0] === ends[1];
        onChange(isSingle && id !== ends[0] ? [Math.min(ends[0], id), Math.max(ends[0], id)] : [id, id]);
    };

    return (
        <TitledBottomSheet isOpen={isOpen} onClose={onClose} title="대화 구간" description="처음 메시지와 마지막 메시지를 차례로 눌러 주세요.">
            <div className="mt-[16px] max-h-[55dvh] overflow-y-auto overscroll-contain px-[22px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                {hasNextPage && <button type="button" onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="w-full cursor-pointer py-[8px] font-bold">이전 메시지 더 보기</button>}
                <ul className="flex flex-col gap-[6px]">
                    {messages.map(message => {
                        const isSelected = ends !== null && message.id >= ends[0] && message.id <= ends[1];

                        return (
                            <li key={message.id}>
                                <button type="button" aria-pressed={isSelected} onClick={() => handleClick(message.id)} className={`${flowBoxClassName} block w-full cursor-pointer text-left ${isSelected ? '!border-[var(--prot-color-brand-primary)] dark:!border-[var(--prot-dark-brand-primary)]' : ''}`}>
                                    <span className={`block ${flowSubClassName}`}>{message.is_mine ? '나' : '상대'} · {formatMonthDay(message.created_at)} {formatTime(message.created_at)}</span>
                                    <span className="line-clamp-2 wrap-anywhere">{message.type === MessageType.TEXT ? message.body : FormatMessageType[message.type]}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
            <div className="flex gap-[8px] px-[22px] pt-[12px] pb-[24px]">
                <button type="button" onClick={() => onChange(null)} className={flowSecondaryClassName}>선택 해제</button>
                <button type="button" onClick={onClose} className={flowPrimaryClassName}>선택 완료</button>
            </div>
        </TitledBottomSheet>
    );
}

export default function TrainerReportScreen({conversationId, messagesQuery, onClose}) {
    const [ends, setEnds] = useState(null);
    const [reason, setReason] = useState(null);
    const [detail, setDetail] = useState('');
    const [openPanel, setOpenPanel] = useState(null);
    const queryClient = useQueryClient();

    // 대화를 연 뒤에 온 메시지는 최신 페이지 쿼리에만 있다 (useConversationMessages 가 받아 둔다). 페이지에 겹쳐 실린 메시지는 id 로 하나만 남긴다
    const {data: latestPage} = useQuery({
        queryKey: getLatestMessagesQueryKey(getTrainerConversationQueryKey(conversationId)),
        queryFn: () => trainerConversationsApi.messages(conversationId, {page: 1}).then(response => response.data),
        enabled: false,
    });
    const pages = [...(messagesQuery.data?.pages ?? []), ...(latestPage ? [latestPage] : [])];
    const messages = [...new Map(pages.flatMap(page => page.data).map(message => [message.id, message])).values()].sort((first, second) => first.id - second.id);
    const selected = ends === null ? [] : messages.filter(message => message.id >= ends[0] && message.id <= ends[1]);
    const close = () => setOpenPanel(null);
    // 고르거나 적은 것이 있으면 뒤로가기, 취소에 한 번 묻는다
    const requestClose = async () => {
        const isDirty = ends !== null || reason !== null || detail.trim() !== '';
        if (isDirty && !await showConfirm({title: '신고를 그만둘까요?', description: '고른 내용과 적은 사유는 저장되지 않아요.', confirmLabel: '나가기', cancelLabel: '계속 작성하기', isDestructive: true})) return;
        onClose();
    };

    const reportMutation = useMutation({
        mutationFn: () => trainerConversationsApi.report(conversationId, {
            reason,
            detail: detail.trim() || null,
            ...(ends && {first_message_id: ends[0], last_message_id: ends[1]}),
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['trainer', 'conversation-reports']});
            onClose();
            showAlert({title: '신고를 접수했어요', description: getReportReceivedText(reason)});
        },
    });

    return (
        <PolicyOverlay label="대화 신고" onClose={requestClose}>
            <div className="pb-[120px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[8.33px]">
                    <BackButton onBack={requestClose} className="mt-[1.67px]"/>
                    <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]">대화 신고</h1>
                </header>

                <main className="mt-[20px] flex flex-col gap-[16px] px-[20px]">
                    <div>
                        <h2 className="break-keep font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)]">신고할 대화를 확인해 주세요</h2>
                        <p className={`mt-[4px] ${flowSubClassName}`}>신고한 구간은 열람 승인을 받은 담당자만 확인해요.</p>
                    </div>
                    <PickerCard title="대화 구간" action="변경" onClick={() => setOpenPanel('range')}>
                        {selected.length > 0 ? formatRange(selected) : '선택한 구간이 없어요.'}
                    </PickerCard>
                    <PickerCard title="신고 유형" action={reason === null ? '선택' : FormatConversationReportReason[reason]} onClick={() => setOpenPanel('reason')}>
                        일반 신고 · 긴급 신고는 우선 확인해요.
                    </PickerCard>
                    <label className="block">
                        <span className="mb-[8px] block font-extrabold">신고 사유</span>
                        <textarea value={detail} onChange={(event) => setDetail(event.target.value)} maxLength={detailMaxLength} rows={5} placeholder="어떤 일이 있었는지 적어 주세요. (선택)" className={`${flowBoxClassName} block w-full resize-none text-[16px]`}/>
                    </label>
                    <p className={flowSubClassName}>일반 신고는 영업일 기준 24시간 이내에 먼저 확인해요. 처리 결과는 따로 알려 드려요. 상대에게는 신고한 사실을 알리지 않아요.</p>
                    <PickerCard title={CONTENT_POLICY_TITLE} action="보기" onClick={() => setOpenPanel('policy')}>커뮤니티에서 지켜야 할 기준</PickerCard>
                    <PickerCard title="신고 접수와 처리 기준" action="보기" onClick={() => setOpenPanel('guide')}>접수한 뒤 처리되는 순서</PickerCard>
                </main>

                <div className="fixed inset-x-0 bottom-0 mx-auto flex max-w-[var(--app-max-width)] gap-[8px] bg-[var(--prot-color-surface-default)] px-[20px] pt-[12px] pb-[calc(16px+env(safe-area-inset-bottom))] dark:bg-[var(--prot-dark-background-main)]">
                    <button type="button" onClick={requestClose} className={flowSecondaryClassName}>취소</button>
                    <button type="button" onClick={() => reportMutation.mutate()} disabled={reason === null || reportMutation.isPending} className={flowPrimaryClassName}>신고하기</button>
                </div>
            </div>

            <RangeSheet isOpen={openPanel === 'range'} onClose={close} messages={messages} ends={ends} onChange={setEnds} hasNextPage={messagesQuery.hasNextPage} isFetchingNextPage={messagesQuery.isFetchingNextPage} fetchNextPage={messagesQuery.fetchNextPage}/>
            <TitledBottomSheet isOpen={openPanel === 'reason'} onClose={close} title="신고 유형">
                <div className="px-[22px] pt-[16px] pb-[24px]">
                    <ReasonRadioGroup ariaLabel="신고 유형" labels={FormatConversationReportReason} value={reason} onChange={setReason} className="gap-[24px]" optionClassName="before:-inset-y-[12px]"/>
                    <button type="button" onClick={close} className={`mt-[16px] h-[52px] w-full ${labelClassName} ${primaryButtonClassName}`}>확인</button>
                </div>
            </TitledBottomSheet>
            <TrainerReportGuideSheet isOpen={openPanel === 'guide'} onClose={close}/>
            {openPanel === 'policy' && <PolicyOverlay Policy={ContentPolicy} label={CONTENT_POLICY_TITLE} onClose={close}/>}
        </PolicyOverlay>
    );
}
