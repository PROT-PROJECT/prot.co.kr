'use client';

import {useState} from "react";
import {useParams, useRouter} from "next/navigation";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {adminMenuCountQueryKey} from "@/components/admin/AdminSideNav";
import {
    AdminCard,
    AdminInfoRow,
    AdminNote,
    accentTextClassName,
    bodySmallClassName,
    caseCancelButtonClassName,
    caseInputClassName,
    caseLabelClassName,
    casePrimaryButtonClassName,
    caseTextareaClassName,
    caseNumber,
    formatShortDateTime,
    useAdminAssignees,
} from "@/components/admin/AdminCaseParts";
import {getFirstCheckDue, getReportStatus, shortReportReasons} from "@/components/admin/adminReports";
import {formatAdminName} from "@/components/admin/adminRoles";
import {borderColorClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {AdminAccessTarget, AdminRole, FormatConversationReportReason, FormatConversationType, MessageType} from "@/enums/types";
import useAdminMe from "@/hooks/useAdminMe";
import axiosInstance from "@/lib/util/axiosInstance";
import {showConfirm} from "@/lib/util/dialog";
import {formatDateTime, formatMessagePreview, formatNullableContact, formatNumber} from "@/lib/util/utils";

const url = '/api/admin/conversations';
const requestsUrl = '/api/admin/access-requests';

const senderTitles = {user: '회원', trainer: '트레이너', owner: '대표'};
const stateLabels = {PENDING: '승인 대기', APPROVED: '승인', REJECTED: '거절', EXPIRED: '만료', REASSIGNED: '담당 변경'};

const hintClassName = `mt-[10px] ${bodySmallClassName} ${secondaryTextClassName}`;
const toServerDateTime = value => `${value.replace('T', ' ')}:00`;
const toInputDateTime = date => new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
const getDefaultUntil = () => toInputDateTime(new Date(Date.now() + 24 * 60 * 60 * 1000));

// 승인받은(또는 요청한) 메시지 구간
const getRangeLabel = request => {
    const from = request.approved_message_from ?? request.message_from;
    const until = request.approved_message_until ?? request.message_until;
    return from && until ? `${formatShortDateTime(from)} – ${formatShortDateTime(until)}` : null;
};

function MessageContent({message}) {
    if (message.type === MessageType.PHOTO && message.photo_img !== null) {
        return (
            <a href={message.photo_img.url} target="_blank" rel="noreferrer" className="block size-[120px] overflow-hidden rounded-[10px]">
                <Img className="size-full object-cover" src={message.photo_img.url} alt="보낸 사진"/>
            </a>
        );
    }
    if (message.type === MessageType.FILE && message.attachment_file !== null) {
        return <a href={message.attachment_file.url} target="_blank" rel="noreferrer" className="break-all underline">{message.attachment_file.name}</a>;
    }
    return <p className="break-words whitespace-pre-line">{formatMessagePreview(message)}</p>;
}

function useHandleReports(conversation, onHandled) {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: () => axiosInstance.patch(`${url}/${conversation.id}/reports/handle`, {last_report_id: conversation.reports[0].id}),
        onSuccess: () => {
            onHandled?.();
            return Promise.all([
                queryClient.invalidateQueries({queryKey: [url]}),
                queryClient.invalidateQueries({queryKey: [requestsUrl]}),
                queryClient.invalidateQueries({queryKey: [adminMenuCountQueryKey]}),
            ]);
        },
    });
    const handle = async () => {
        const isConfirmed = await showConfirm({title: '이 대화의 신고를 처리 완료로 바꿀까요?', description: '대화를 확인하고 필요한 조치를 마친 뒤 눌러주세요. 처리하면 원문을 다시 열람할 수 없어요. 이용 정지와 탈퇴 처리는 회원, 트레이너 메뉴에서 할 수 있어요.', confirmLabel: '처리 완료'});
        if (isConfirmed) mutation.mutate();
    };
    return {handle, isPending: mutation.isPending};
}

// 구간을 정해 승인을 요청한다. 승인받았으면 사유를 적고 원문을 연다
function RequestCard({conversation, approved, onOpen}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [reason, setReason] = useState('');
    const [until, setUntil] = useState(getDefaultUntil);
    const canView = conversation.can_view_original === 1;

    const requestMutation = useMutation({
        mutationFn: () => axiosInstance.post(requestsUrl, {
            target_type: AdminAccessTarget.CONVERSATION,
            target_id: conversation.id,
            message_from: toServerDateTime(from),
            message_until: toServerDateTime(to),
            reason: reason.trim(),
            requested_until: toServerDateTime(until),
        }),
        onSuccess: () => {
            setReason('');
            return queryClient.invalidateQueries({queryKey: [requestsUrl]});
        },
    });
    const openMutation = useMutation({
        mutationFn: () => axiosInstance.post(`${url}/${conversation.id}/original`, {reason: reason.trim()}),
        onSuccess: response => {
            onOpen(response.data.data);
            return queryClient.invalidateQueries({queryKey: ['/api/admin/access-logs']});
        },
    });

    let blockedHint = null;
    if (conversation.reports.length === 0) blockedHint = '회원, 트레이너가 신고한 대화만 열람할 수 있어요.';
    else if (conversation.reports.every(report => report.handled_at !== null)) blockedHint = '처리를 마친 신고는 원문을 열람할 수 없어요.';
    else if (!canView) blockedHint = conversation.assigned_admin === null ? '담당자를 배정하면 그 담당자가 요청할 수 있어요.' : '배정된 담당자만 원문을 열람할 수 있어요.';

    return (
        <AdminCard title="대화 원문 열람 요청" description="신고된 대화 중 확인이 필요한 구간만 요청하세요.">
            <div className="mt-[20px] grid grid-cols-2 gap-[10px]">
                <label className={caseLabelClassName}>시작 시각<input type="datetime-local" value={from} disabled={!canView} onChange={event => setFrom(event.target.value)} className={`mt-[8px] font-normal ${caseInputClassName}`}/></label>
                <label className={caseLabelClassName}>종료 시각<input type="datetime-local" value={to} disabled={!canView} onChange={event => setTo(event.target.value)} className={`mt-[8px] font-normal ${caseInputClassName}`}/></label>
            </div>
            <label htmlFor="report-reason" className={`mt-[20px] ${caseLabelClassName}`}>열람 사유</label>
            <textarea id="report-reason" value={reason} maxLength={200} disabled={!canView} onChange={event => setReason(event.target.value)} className={`mt-[8px] ${caseTextareaClassName}`}/>
            <label htmlFor="report-until" className={`mt-[20px] ${caseLabelClassName}`}>열람 종료 시각</label>
            <input id="report-until" type="datetime-local" value={until} disabled={!canView} onChange={event => setUntil(event.target.value)} className={`mt-[8px] ${caseInputClassName}`}/>
            <AdminNote className="mt-[24px]">열람 목적과 구간이 기록되며, 승인되지 않은 대화는 가려져요.</AdminNote>
            {blockedHint && <p className={hintClassName}>{blockedHint}</p>}
            <div className="mt-[24px] flex gap-[10px]">
                <button type="button" onClick={() => router.push('/admin/conversations')} className={`w-[174px] flex-none ${caseCancelButtonClassName}`}>취소</button>
                <button type="button" onClick={() => requestMutation.mutate()} disabled={!canView || from === '' || to === '' || reason.trim() === '' || until === '' || requestMutation.isPending} className={`flex-1 ${casePrimaryButtonClassName}`}>승인 요청</button>
            </div>
            {approved && (
                <>
                    <button type="button" onClick={() => openMutation.mutate()} disabled={!canView || reason.trim() === '' || openMutation.isPending} className={`mt-[10px] w-full ${casePrimaryButtonClassName}`}>승인 구간 원문 열람</button>
                    <p className={hintClassName}>승인된 요청이 있어요. 위에 열람 사유를 적고 눌러 주세요. 열람할 때마다 기록돼요.</p>
                </>
            )}
        </AdminCard>
    );
}

function AssigneeField({conversation}) {
    const queryClient = useQueryClient();
    const {data: me} = useAdminMe();
    const isOpen = conversation.reports.some(report => report.handled_at === null);
    const canAssign = me.role === AdminRole.SUPER && isOpen;
    const assignees = useAdminAssignees(canAssign);
    const currentId = conversation.assigned_admin === null ? '' : String(conversation.assigned_admin.id);
    const [assigneeId, setAssigneeId] = useState(currentId);
    const assignMutation = useMutation({
        mutationFn: () => axiosInstance.patch(`${url}/${conversation.id}/assignee`, {admin_id: Number(assigneeId)}),
        onSuccess: () => queryClient.invalidateQueries({queryKey: [url]}),
    });

    if (!canAssign) return <AdminInfoRow label="담당자">{conversation.assigned_admin === null ? '배정 전' : formatAdminName(conversation.assigned_admin)}</AdminInfoRow>;

    return (
        <div className="mt-[10px] flex gap-[10px]">
            <select aria-label="담당자" value={assigneeId} onChange={event => setAssigneeId(event.target.value)} className={`flex-1 ${caseInputClassName}`}>
                <option value="">담당자 선택</option>
                {assignees.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <button type="button" disabled={assigneeId === '' || assigneeId === currentId || assignMutation.isPending} onClick={() => assignMutation.mutate()} className={caseCancelButtonClassName}>배정</button>
        </div>
    );
}

function HistoryCard({conversation, latest}) {
    const router = useRouter();
    const {handle, isPending} = useHandleReports(conversation);
    const due = getFirstCheckDue(conversation.reports);
    const contact = conversation.center_user && formatNullableContact((conversation.center_user.user ?? conversation.center_user).contact);

    return (
        <AdminCard title="승인 요청 내역" description="승인 전에는 대화 원문을 열 수 없어요." className="flex flex-col">
            <span className={`mt-[20px] w-fit rounded-[8px] bg-[var(--prot-color-surface-brand-subtle)] px-[9px] py-[5px] font-bold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] dark:bg-[var(--prot-dark-brand-tint)] ${accentTextClassName}`}>
                {latest ? stateLabels[latest.state] : '미요청'}
            </span>
            <div className={`mt-[10px] border-b ${borderColorClassName}`}><AdminInfoRow label="요청 범위">{latest ? getRangeLabel(latest) ?? latest.scope : '-'}</AdminInfoRow></div>
            <div className={`border-b ${borderColorClassName}`}><AdminInfoRow label="최초 확인 기한">{due === null ? '-' : formatShortDateTime(due)}</AdminInfoRow></div>
            <AdminInfoRow label="진행 상태">{getReportStatus(conversation)}</AdminInfoRow>
            <AdminNote className="mt-[10px]">원문 열람 승인은 신고 처리와 별도로 진행됩니다.</AdminNote>

            <div className={`mt-[20px] border-t pt-[6px] ${borderColorClassName}`}>
                <AdminInfoRow label="대화">{FormatConversationType[conversation.type]} · 메시지 {formatNumber(conversation.message_count)}개</AdminInfoRow>
                {conversation.center_user && <AdminInfoRow label="회원">{conversation.center_user.name} ({contact})</AdminInfoRow>}
                {conversation.trainer && <AdminInfoRow label="트레이너">{conversation.trainer.name} ({formatNullableContact(conversation.trainer.contact)})</AdminInfoRow>}
                <ul className="flex flex-col gap-[10px]">
                    {conversation.reports.map(report => (
                        <li key={report.id} className={`${bodySmallClassName} ${primaryTextClassName}`}>
                            <p className="font-bold break-words">{report.is_urgent && <span className={`mr-[6px] ${accentTextClassName}`}>긴급</span>}{FormatConversationReportReason[report.reason]}</p>
                            <p className={secondaryTextClassName}>{report.reporter_name} {senderTitles[report.reporter_type]} · {formatDateTime(report.created_at, '.')} · {report.handled_at === null ? '처리 전' : '처리 완료'}</p>
                        </li>
                    ))}
                </ul>
                <AssigneeField key={`${conversation.id}-${conversation.assigned_admin?.id}`} conversation={conversation}/>
            </div>

            <div className="mt-auto flex gap-[10px] pt-[24px]">
                <button type="button" onClick={() => router.push('/admin/conversations')} className={`flex-1 ${caseCancelButtonClassName}`}>신고 목록으로</button>
                {conversation.can_view_original === 1 && <button type="button" onClick={handle} disabled={isPending} className={`flex-1 ${casePrimaryButtonClassName}`}>신고 처리 완료</button>}
            </div>
        </AdminCard>
    );
}

function MessagesCard({opened, approved, onClose}) {
    const range = approved ? getRangeLabel(approved) : null;

    return (
        <AdminCard title="대화 확인" description={[range, approved?.expires_at && `열람 종료 ${formatShortDateTime(approved.expires_at)}`].filter(Boolean).join(' / ') || null}>
            {range && <AdminNote className="mt-[20px] py-[12px]!">이전 대화는 열람 범위 밖입니다.</AdminNote>}
            <ol className="mt-[20px] flex max-h-[420px] flex-col gap-[20px] overflow-y-auto">
                {opened.messages.map(message => (
                    <li key={message.id} className={`min-w-0 ${bodySmallClassName} ${primaryTextClassName}`}>
                        <p className={secondaryTextClassName}>{formatDateTime(message.created_at, '.').slice(11)} {message.sender?.name} {senderTitles[message.sender_type]}</p>
                        <div className="mt-[4px]"><MessageContent message={message}/></div>
                    </li>
                ))}
            </ol>
            {opened.messages.length === 0 && <p className={hintClassName}>승인한 구간에 메시지가 없어요.</p>}
            {range && <AdminNote className="mt-[20px] py-[12px]!">이후 대화는 열람 범위 밖입니다.</AdminNote>}
            <button type="button" onClick={onClose} className={`mt-[24px] w-full ${caseCancelButtonClassName}`}>열람 종료</button>
        </AdminCard>
    );
}

// 서버에는 결과 안내 발송이 없어 안내 내용과 이의제기 경로는 자리만 둔다
function ResultCard({conversation, onClose}) {
    const {handle, isPending} = useHandleReports(conversation, onClose);

    return (
        <AdminCard title="조치 결과 안내" description="신고자에게 전달할 내용만 작성하세요.">
            <label htmlFor="result-status" className={`mt-[20px] ${caseLabelClassName}`}>처리 상태</label>
            <select id="result-status" disabled className={`mt-[8px] ${caseInputClassName}`}><option>조치 완료</option></select>
            <label htmlFor="result-message" className={`mt-[20px] ${caseLabelClassName}`}>안내 내용</label>
            <textarea id="result-message" disabled placeholder="-" className={`mt-[8px] ${caseTextareaClassName}`}/>
            <label className={`mt-[20px] flex items-center gap-[10px] font-bold opacity-40 ${bodySmallClassName}`}><input type="checkbox" disabled className="size-[22px]"/>이의제기 경로 포함</label>
            <p className={hintClassName}>결과 안내 발송은 아직 없어 처리 상태만 바뀌어요.</p>
            <div className="mt-[24px] flex gap-[10px]">
                <button type="button" onClick={onClose} className={`w-[174px] flex-none ${caseCancelButtonClassName}`}>취소</button>
                <button type="button" onClick={handle} disabled={isPending} className={`flex-1 ${casePrimaryButtonClassName}`}>신고 처리 완료</button>
            </div>
        </AdminCard>
    );
}

export default function Page() {
    const {id} = useParams();
    const {data: me} = useAdminMe();
    const [opened, setOpened] = useState(null);
    const itemQuery = useQuery({
        queryKey: [url, 'detail', id],
        queryFn: async () => (await axiosInstance.get(`${url}/${id}`)).data.data,
    });
    const requestsQuery = useQuery({
        queryKey: [requestsUrl, 'conversations'],
        queryFn: async () => (await axiosInstance.get(requestsUrl, {params: {target_type: AdminAccessTarget.CONVERSATION, per_page: 100}})).data.data,
    });

    const conversation = itemQuery.data;
    // 최신 신청이 앞이다
    const requests = requestsQuery.data?.filter(request => request.target_id === Number(id)) ?? [];
    const approved = requests.find(request => request.state === 'APPROVED' && request.admin.id === me.id);
    const isOpened = opened !== null && conversation?.can_view_original === 1;
    const number = caseNumber('CONVERSATION', id);

    return (
        <>
            {isOpened
                ? <AdminPageHeader title="신고 처리" description={<>{number}<span className="px-[10px]">/</span>승인한 대화 구간만 확인할 수 있어요.</>}/>
                : <AdminPageHeader title="신고 상세" description={conversation ? <>{number}<span className="px-[10px]">/</span>{conversation.center.name}<span className="px-[10px]">/</span>{conversation.reports.length > 0 ? shortReportReasons[conversation.reports[0].reason] : '신고 없음'}<span className="px-[10px]">/</span>{getReportStatus(conversation)}</> : ' '}/>}
            {itemQuery.isError && <p className={`py-[60px] text-center ${bodySmallClassName} ${secondaryTextClassName}`}>신고를 불러오지 못했어요.</p>}
            {itemQuery.isLoading && <Skeleton className="h-[690px] w-full rounded-[18px]"/>}
            {conversation && (
                <div className="mt-[7px] grid min-h-[698px] items-stretch gap-[23px] min-[1200px]:grid-cols-2">
                    {isOpened ? (
                        <>
                            <MessagesCard opened={opened} approved={approved} onClose={() => setOpened(null)}/>
                            <ResultCard conversation={conversation} onClose={() => setOpened(null)}/>
                        </>
                    ) : (
                        <>
                            <RequestCard conversation={conversation} approved={approved} onOpen={setOpened}/>
                            <HistoryCard conversation={conversation} latest={requests[0]}/>
                        </>
                    )}
                </div>
            )}
        </>
    );
}
