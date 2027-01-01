'use client';

import {useCallback, useState} from "react";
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
    AdminUntilNote,
    MetaSlash,
    accentTextClassName,
    bodySmallClassName,
    caseCancelButtonClassName,
    caseInputClassName,
    caseLabelClassName,
    casePrimaryButtonClassName,
    caseCheckboxClassName,
    caseSelectClassName,
    caseTextareaClassName,
    caseNumber,
    formatShortDateTime,
    useAdminAssignees,
} from "@/components/admin/AdminCaseParts";
import {PurposeSelect, toOneLine, useAccessExpiry} from "@/components/admin/AdminAccessFields";
import {getFirstCheckDue, getReportStatus, useConversationAccessRequests} from "@/components/admin/adminReports";
import {formatAdminName} from "@/components/admin/adminRoles";
import {primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {AdminAccessItem, AdminAccessTarget, AdminRole, FormatAdminAccessItem, FormatConversationReportReason, FormatConversationType, FormatMessageType, MessageType} from "@/enums/types";
import useAdminMe from "@/hooks/useAdminMe";
import axiosInstance from "@/lib/util/axiosInstance";
import {showConfirm} from "@/lib/util/dialog";
import {formatDateTime, formatMessagePreview, formatNullableContact, formatNumber} from "@/lib/util/utils";

const url = '/api/admin/conversations';
const requestsUrl = '/api/admin/access-requests';

const senderTitles = {user: '회원', trainer: '트레이너', owner: '대표'};
const stateLabels = {PENDING: '승인 대기', APPROVED: '승인', REJECTED: '거절', EXPIRED: '만료', REASSIGNED: '담당 변경'};

const hintClassName = `mt-[10px] ${bodySmallClassName} ${secondaryTextClassName}`;
const toServerDateTime = (value, seconds = '00') => `${value.replace('T', ' ')}:${seconds}`;
const toInputDateTime = date => new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
const getDefaultUntil = () => toInputDateTime(new Date(Date.now() + 24 * 60 * 60 * 1000));
// 담당자가 처음 확인한 시각 (가장 이른 것). 처리 전 신고가 있으면 그 신고들만 보고, 하나라도 아직 확인 전이면 없다
const getFirstCheckedAt = reports => {
    const pending = reports.filter(report => report.handled_at === null);
    if (pending.some(report => !report.first_checked_at)) return undefined;

    return (pending.length > 0 ? pending : reports).map(report => report.first_checked_at).filter(Boolean).sort()[0];
};
const RESULT_MAX_LENGTH = 1000;

// 승인받은(또는 요청한) 항목
const getItems = request => request.approved_items ?? request.items ?? [];

// 승인받은(또는 요청한) 메시지 구간. 연락처만이면 신청 때 적은 구간이 남아 있어도 열리는 메시지가 없다
const getRangeLabel = request => {
    if (!getItems(request).some(item => item === AdminAccessItem.ORIGINAL || item === AdminAccessItem.PHOTOS)) return null;
    const from = request.approved_message_from ?? request.message_from;
    const until = request.approved_message_until ?? request.message_until;
    if (!from || !until) return null;
    const end = formatShortDateTime(until);
    return `${formatShortDateTime(from)} – ${from.slice(0, 10) === until.slice(0, 10) ? end.slice(6) : end}`;
};

// 승인하지 않은 본문, 첨부는 서버가 비워 보낸다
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
    if (message.type === MessageType.PHOTO || message.type === MessageType.FILE) return <p className={secondaryTextClassName}>{FormatMessageType[message.type]} · 첨부 원본은 승인 범위 밖이에요.</p>;
    if (message.body === null && message.type === MessageType.TEXT) return <p className={secondaryTextClassName}>본문은 승인 범위 밖이에요.</p>;
    return <p className="break-words whitespace-pre-line">{formatMessagePreview(message)}</p>;
}

function useHandleReports(conversation, onHandled) {
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: result => axiosInstance.patch(`${url}/${conversation.id}/reports/handle`, {
            last_report_id: conversation.reports[0].id,
            // 화면에 보인 이의제기만 종결한다. 그사이 들어온 것이 있으면 서버가 거절한다
            appealed_report_ids: conversation.reports.filter(report => report.handled_at === null && report.appealed_at).map(report => report.id),
            ...result,
        }),
        onSuccess: () => onHandled?.(),
        // 실패해도 다시 받는다. 승인이 끝났거나 다른 관리자가 먼저 처리했을 수 있다
        onSettled: () => Promise.all([
            queryClient.invalidateQueries({queryKey: [url]}),
            queryClient.invalidateQueries({queryKey: [requestsUrl]}),
            queryClient.invalidateQueries({queryKey: [adminMenuCountQueryKey]}),
        ]),
    });
    const handle = async (message, reason) => {
        const isConfirmed = await showConfirm({title: '이 대화의 신고를 처리 완료로 바꿀까요?', description: '대화를 확인하고 필요한 조치를 마친 뒤 눌러주세요. 처리하면 원문을 다시 열람할 수 없어요. 이용 정지와 탈퇴 처리는 회원, 트레이너 메뉴에서 할 수 있어요.', confirmLabel: '처리 완료'});
        if (isConfirmed) mutation.mutate({result_message: message.trim(), result_reason: reason.trim()});
    };
    return {handle, isPending: mutation.isPending};
}

// 항목과 구간을 정해 승인을 요청한다. 승인받았으면 목적과 사유를 적고 원문을 연다
function RequestCard({conversation, approved, isUnknown, onOpen}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [items, setItems] = useState([]);
    const [purpose, setPurpose] = useState('');
    const [reason, setReason] = useState('');
    const [until, setUntil] = useState(getDefaultUntil);
    const canView = conversation.can_view_original === 1;
    // 연락처만 요청할 때는 메시지 구간이 없다
    const needsRange = items.includes(AdminAccessItem.ORIGINAL) || items.includes(AdminAccessItem.PHOTOS);

    const requestMutation = useMutation({
        mutationFn: () => axiosInstance.post(requestsUrl, {
            target_type: AdminAccessTarget.CONVERSATION,
            target_id: conversation.id,
            items,
            // 끝나는 분에 온 메시지도 들어가게 59초까지
            ...(needsRange && {message_from: toServerDateTime(from), message_until: toServerDateTime(to, '59')}),
            purpose,
            reason: reason.trim(),
            requested_until: toServerDateTime(until),
        }),
        onSuccess: () => {
            setReason('');
            return queryClient.invalidateQueries({queryKey: [requestsUrl]});
        },
    });
    const openMutation = useMutation({
        mutationFn: () => axiosInstance.post(`${url}/${conversation.id}/original`, {purpose, reason: reason.trim()}),
        onSuccess: response => {
            onOpen(response.data.data);
            return queryClient.invalidateQueries({queryKey: ['/api/admin/access-logs']});
        },
        onError: () => Promise.all([
            queryClient.invalidateQueries({queryKey: [url]}),
            queryClient.invalidateQueries({queryKey: [requestsUrl]}),
        ]),
        // 원문은 화면을 닫으면 남기지 않는다
        gcTime: 0,
    });

    const canRequest = canView && items.length > 0 && (!needsRange || (from !== '' && to !== '')) && purpose !== '' && reason.trim() !== '' && until !== '' && !requestMutation.isPending;

    let blockedHint = null;
    if (conversation.reports.length === 0) blockedHint = '회원, 트레이너가 신고한 대화만 열람할 수 있어요.';
    else if (conversation.reports.every(report => report.handled_at !== null)) blockedHint = '처리를 마친 신고는 원문을 열람할 수 없어요.';
    else if (!canView) blockedHint = conversation.assigned_admin === null ? '담당자를 배정하면 그 담당자가 요청할 수 있어요.' : '배정된 담당자만 원문을 열람할 수 있어요.';

    return (
        <AdminCard title="대화 원문 열람 요청" description="신고된 대화 중 확인이 필요한 구간만 요청하세요." className="flex flex-col pb-[33px]!">
            <fieldset disabled={!canView} className="mt-[32px]">
                <legend className={caseLabelClassName}>열람 항목</legend>
                <div className="mt-[10px] flex flex-wrap gap-[20px]">
                    {Object.values(AdminAccessItem).map(item => (
                        <label key={item} className={`flex items-center gap-[8px] font-bold ${bodySmallClassName} ${canView ? 'cursor-pointer' : 'opacity-40'}`}>
                            <input type="checkbox" checked={items.includes(item)} onChange={event => setItems(event.target.checked ? [...items, item] : items.filter(value => value !== item))} className="size-[22px] accent-[var(--prot-color-brand-primary)]"/>
                            {FormatAdminAccessItem[item]}
                        </label>
                    ))}
                </div>
            </fieldset>
            <div className="mt-[20px] grid grid-cols-2 gap-[10px]">
                <label className={caseLabelClassName}>시작 시각<input type="datetime-local" value={from} disabled={!canView} onChange={event => setFrom(event.target.value)} className={`mt-[8px] font-normal ${caseInputClassName}`}/></label>
                <label className={caseLabelClassName}>종료 시각<input type="datetime-local" value={to} disabled={!canView} onChange={event => setTo(event.target.value)} className={`mt-[8px] font-normal ${caseInputClassName}`}/></label>
            </div>
            <PurposeSelect id="report-purpose" value={purpose} onChange={setPurpose} disabled={!canView} className="mt-[20px]"/>
            <label htmlFor="report-reason" className={`mt-[20px] ${caseLabelClassName}`}>열람 사유</label>
            <textarea id="report-reason" value={reason} maxLength={200} disabled={!canView} onChange={event => setReason(toOneLine(event.target.value))} placeholder="열람이 필요한 이유를 한 줄로 적어 주세요" className={`mt-[8px] ${caseTextareaClassName} h-[72px]! flex-none`}/>
            <AdminUntilNote className="mt-[20px]" value={until} onChange={setUntil} disabled={!canView}>{approved ? '승인된 요청이 있어요. 열람 목적과 사유를 적고 원문을 여세요. 열람할 때마다 기록돼요.' : '열람 목적과 구간이 기록되며, 승인되지 않은 대화는 가려져요.'}</AdminUntilNote>
            {blockedHint && <p className={hintClassName}>{blockedHint}</p>}
            {isUnknown && <p className={hintClassName}>열람 신청 내역을 불러오지 못했어요. 새로고침해 주세요.</p>}
            {/* 승인받은 요청이 있으면 주 버튼이 원문 열람이 되고 '승인 요청'(다른 구간)이 옆으로 간다 */}
            <div className="mt-auto flex gap-[10px] pt-[24px]">
                {approved
                    ? <button type="button" onClick={() => requestMutation.mutate()} disabled={!canRequest} className={`w-[174px] flex-none ${caseCancelButtonClassName}`}>승인 요청</button>
                    : <button type="button" onClick={() => router.push('/admin/conversations')} className={`w-[174px] flex-none ${caseCancelButtonClassName}`}>취소</button>}
                {approved
                    ? <button type="button" onClick={() => openMutation.mutate()} disabled={!canView || purpose === '' || reason.trim() === '' || openMutation.isPending} className={`flex-1 ${casePrimaryButtonClassName}`}>승인 구간 원문 열람</button>
                    : <button type="button" onClick={() => requestMutation.mutate()} disabled={!canRequest} className={`flex-1 ${casePrimaryButtonClassName}`}>승인 요청</button>}
            </div>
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
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({queryKey: [url]}),
            queryClient.invalidateQueries({queryKey: [requestsUrl]}),
        ]),
    });

    if (!canAssign) return <AdminInfoRow label="담당자">{conversation.assigned_admin === null ? '배정 전' : formatAdminName(conversation.assigned_admin)}</AdminInfoRow>;

    return (
        <div className="mt-[10px] flex gap-[10px]">
            <select aria-label="담당자" value={assigneeId} onChange={event => setAssigneeId(event.target.value)} className={`flex-1 ${caseSelectClassName}`}>
                <option value="">담당자 선택</option>
                {assignees.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <button type="button" disabled={assigneeId === '' || assigneeId === currentId || assignMutation.isPending} onClick={() => assignMutation.mutate()} className={caseCancelButtonClassName}>배정</button>
        </div>
    );
}

function HistoryCard({conversation, latest, isUnknown}) {
    const router = useRouter();
    const {handle, isPending} = useHandleReports(conversation);
    const [message, setMessage] = useState('');
    const [reason, setReason] = useState('');
    const checkedAt = getFirstCheckedAt(conversation.reports);
    const due = getFirstCheckDue(conversation.reports);
    const contact = conversation.center_user && formatNullableContact((conversation.center_user.user ?? conversation.center_user).contact);
    // 처음 열 때만 정한다. 담당자를 지정해 값이 바뀌어도 접히지 않게 한다
    const [isOpen] = useState(() => conversation.reports.some(report => report.handled_at === null));

    return (
        <AdminCard title="승인 요청 내역" description="승인 전에는 대화 원문을 열 수 없어요." className="flex flex-col pb-[33px]!">
            <span className={`mt-[46px] w-fit rounded-[8px] bg-[var(--prot-color-surface-brand-subtle)] px-[9px] py-[5px] font-bold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] dark:bg-[var(--prot-dark-brand-tint)] ${accentTextClassName}`}>
                {latest ? stateLabels[latest.state] : (isUnknown ? '-' : '미요청')}
            </span>
            <div className="mt-[22px] [&>div]:min-h-[61px]">
                <AdminInfoRow label="요청 범위">{latest ? getRangeLabel(latest) ?? (latest.approved_items ? '-' : latest.scope) : '-'}</AdminInfoRow>
                <AdminInfoRow label="요청 항목">{getItems(latest ?? {}).map(item => FormatAdminAccessItem[item]).join(', ') || '-'}</AdminInfoRow>
                <AdminInfoRow label="최초 확인">{checkedAt ? formatShortDateTime(checkedAt) : '-'}</AdminInfoRow>
                <AdminInfoRow label="진행 상태">{getReportStatus(conversation)}</AdminInfoRow>
            </div>
            <AdminNote className="mt-[55px] py-[23px]!">원문 열람 승인은 신고 처리와 별도로 진행됩니다.</AdminNote>

            {/* 시안에 없는 대화 정보, 신고 사유, 담당자 배정, 바로 처리는 접어 둔다. 처리 전 신고가 있으면 펼친다 */}
            <details open={isOpen} className="mt-[16px]">
                <summary className={`cursor-pointer font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>신고 내용과 담당자</summary>
                <AdminInfoRow label="지점">{conversation.center.name}</AdminInfoRow>
                <AdminInfoRow label="대화">{FormatConversationType[conversation.type]} · 메시지 {formatNumber(conversation.message_count)}개</AdminInfoRow>
                {conversation.center_user && <AdminInfoRow label="회원">{conversation.center_user.name} ({contact})</AdminInfoRow>}
                {conversation.trainer && <AdminInfoRow label="트레이너">{conversation.trainer.name} ({formatNullableContact(conversation.trainer.contact)})</AdminInfoRow>}
                <AdminInfoRow label="최초 확인 기한">{due === null ? '-' : formatShortDateTime(due)}</AdminInfoRow>
                <ul className="flex flex-col gap-[10px]">
                    {conversation.reports.map(report => (
                        <li key={report.id} className={`${bodySmallClassName} ${primaryTextClassName}`}>
                            <p className="font-bold break-words">{report.is_urgent && <span className={`mr-[6px] ${accentTextClassName}`}>긴급</span>}{FormatConversationReportReason[report.reason]}</p>
                            <p className={secondaryTextClassName}>{report.reporter_name} {senderTitles[report.reporter_type]} · {formatDateTime(report.created_at, '.')} · {report.handled_at === null ? '처리 전' : '처리 완료'}</p>
                            {report.range_started_at && <p>신고 구간: {formatDateTime(report.range_started_at, '.')} ~ {formatDateTime(report.range_ended_at, '.')} · 메시지 {report.range_message_count}개</p>}
                            {report.has_detail && <p>직접 적은 사유가 있어요. 원문 열람 승인을 받으면 대화 확인에서 볼 수 있어요.</p>}
                            {report.result_message && <p className="break-words whitespace-pre-line">안내: {report.result_message}</p>}
                            {report.result_reason && <p className="break-words whitespace-pre-line">사유: {report.result_reason}</p>}
                            {report.appeal_reason && <p className={`break-words whitespace-pre-line ${accentTextClassName}`}>이의제기: {report.appeal_reason}</p>}
                            {report.appeal_result_message && <p className="break-words whitespace-pre-line">이의제기 답: {report.appeal_result_message}</p>}
                            {report.appeal_result_reason && <p className="break-words whitespace-pre-line">답 사유: {report.appeal_result_reason}</p>}
                        </li>
                    ))}
                </ul>
                <AssigneeField key={`${conversation.id}-${conversation.assigned_admin?.id}`} conversation={conversation}/>
                {conversation.can_view_original === 1 && (
                    <>
                        <label htmlFor="quick-result-message" className={`mt-[10px] ${caseLabelClassName}`}>안내 내용</label>
                        <textarea id="quick-result-message" value={message} maxLength={RESULT_MAX_LENGTH} onChange={event => setMessage(event.target.value)} className={`mt-[8px] ${caseTextareaClassName} h-[72px]! flex-none`}/>
                        <label htmlFor="quick-result-reason" className={`mt-[10px] ${caseLabelClassName}`}>처리 사유</label>
                        <textarea id="quick-result-reason" value={reason} maxLength={RESULT_MAX_LENGTH} onChange={event => setReason(event.target.value)} className={`mt-[8px] ${caseTextareaClassName} h-[72px]! flex-none`}/>
                        <button type="button" onClick={() => handle(message, reason)} disabled={isPending || message.trim() === '' || reason.trim() === ''} className={`mt-[10px] w-full ${caseCancelButtonClassName}`}>열람 없이 처리 완료</button>
                    </>
                )}
            </details>

            <div className="mt-auto mb-[6px] pt-[24px]">
                <button type="button" onClick={() => router.push('/admin/conversations')} className={`w-full ${caseCancelButtonClassName} h-[40px]!`}>신고 목록으로</button>
            </div>
        </AdminCard>
    );
}

function MessagesCard({opened, approvals, onClose}) {
    // 서버는 유효한 승인 구간을 모두 합쳐 내려준다
    const ranges = approvals.map(getRangeLabel).filter(Boolean);
    const isPartial = ranges.length > 0;
    const opensContact = approvals.some(request => getItems(request).includes(AdminAccessItem.CONTACT));
    const isMultiDay = new Set(opened.messages.map(message => formatDateTime(message.created_at, '.').slice(0, 10))).size > 1;
    // 시안처럼 이름 대신 신고한 쪽인지만 보여준다. 양쪽이 다 신고했으면 역할을 보여준다
    const reporterTypes = new Set(opened.reports.filter(report => report.handled_at === null).map(report => report.reporter_type));
    const getSenderLabel = type => {
        if (reporterTypes.size !== 1) return senderTitles[type];
        return reporterTypes.has(type) ? '신고자' : '대화 상대';
    };

    return (
        <AdminCard title="대화 확인" description={(isPartial || Boolean(opened.access_until)) && <>{ranges.join(', ')}{isPartial && opened.access_until && <MetaSlash/>}{opened.access_until && `열람 종료 ${formatShortDateTime(opened.access_until)}`}</>} className="flex flex-col pb-[33px]!">
            {opensContact && (
                <div className="mt-[24px]">
                    {opened.center_user && <AdminInfoRow label="회원 연락처">{formatNullableContact((opened.center_user.user ?? opened.center_user).contact)}</AdminInfoRow>}
                    {opened.trainer && <AdminInfoRow label="트레이너 연락처">{formatNullableContact(opened.trainer.contact)}</AdminInfoRow>}
                </div>
            )}
            {isPartial && <AdminNote className="mt-[53px]">이전 대화는 열람 범위 밖입니다.</AdminNote>}
            {opened.reports.filter(report => report.detail).map(report => (
                <p key={report.id} className={`mt-[24px] break-words whitespace-pre-line ${bodySmallClassName} ${primaryTextClassName}`}>신고자가 적은 사유: {report.detail}</p>
            ))}
            <ol className="mt-[46px] flex max-h-[420px] flex-col gap-[62px] overflow-y-auto">
                {opened.messages.map(message => (
                    <li key={message.id} className={`min-w-0 ${primaryTextClassName}`}>
                        <p className={`${bodySmallClassName} ${secondaryTextClassName}`}>{formatDateTime(message.created_at, '.').slice(isMultiDay ? 5 : 11)}<span className="pl-[10px]">{getSenderLabel(message.sender_type)}</span></p>
                        <div className="mt-[16px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]"><MessageContent message={message}/></div>
                    </li>
                ))}
            </ol>
            {opened.messages.length === 0 && <p className={hintClassName}>{isPartial ? '승인한 구간에 볼 수 있는 메시지가 없어요.' : '메시지는 승인 항목에 없어요.'}</p>}
            {isPartial && <AdminNote className="mt-[65px]">이후 대화는 열람 범위 밖입니다.</AdminNote>}
            <div className="mt-auto mb-[8px] pt-[24px]">
                <button type="button" onClick={onClose} className={`w-full ${caseCancelButtonClassName} h-[40px]!`}>열람 종료</button>
            </div>
        </AdminCard>
    );
}

// 안내 내용과 처리 사유를 적어 신고한 사람에게 알리고, 받은 사람은 7일 안에 한 번 이의를 제기할 수 있다
// 처리 대상은 열람한 시점의 신고까지다. 그 뒤에 들어온 신고는 보지 않았으니 처리 전으로 남는다
function ResultCard({opened, onClose}) {
    const {handle, isPending} = useHandleReports(opened, onClose);
    const [message, setMessage] = useState('');
    const [reason, setReason] = useState('');

    return (
        <AdminCard title="조치 결과 안내" description="신고자에게 전달할 내용만 작성하세요." className="flex flex-col pb-[33px]!">
            <label htmlFor="result-status" className={`mt-[49px] ${caseLabelClassName}`}>처리 상태</label>
            <select id="result-status" disabled className={`mt-[8px] ${caseSelectClassName}`}><option>조치 완료</option></select>
            <label htmlFor="result-message" className={`mt-[44px] ${caseLabelClassName}`}>안내 내용</label>
            <textarea id="result-message" value={message} maxLength={RESULT_MAX_LENGTH} onChange={event => setMessage(event.target.value)} className={`mt-[8px] ${caseTextareaClassName} h-[153px]! flex-none`}/>
            <label htmlFor="result-reason" className={`mt-[16px] ${caseLabelClassName}`}>처리 사유</label>
            <textarea id="result-reason" value={reason} maxLength={RESULT_MAX_LENGTH} onChange={event => setReason(event.target.value)} className={`mt-[8px] ${caseTextareaClassName} h-[72px]! flex-none`}/>
            <label className={`mt-[24px] flex items-center gap-[10px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}><input type="checkbox" checked disabled readOnly className={caseCheckboxClassName}/>이의제기 경로 포함</label>
            <p className={hintClassName}>이번에 처리하는 신고를 한 사람 모두에게 같은 안내 내용과 사유를 보내요.</p>
            <div className="mt-auto flex gap-[10px] pt-[24px]">
                <button type="button" onClick={onClose} className={`w-[174px] flex-none ${caseCancelButtonClassName}`}>취소</button>
                <button type="button" onClick={() => handle(message, reason)} disabled={isPending || message.trim() === '' || reason.trim() === ''} className={`flex-1 ${casePrimaryButtonClassName}`}>결과 안내 보내기</button>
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
        // opened=1 일 때만 서버가 담당자의 최초 확인 시각을 남긴다
        queryFn: async () => (await axiosInstance.get(`${url}/${id}`, {params: {opened: 1}})).data.data,
    });
    const requestsQuery = useConversationAccessRequests();

    const conversation = itemQuery.data;
    // 최신 신청이 앞이다
    const requests = requestsQuery.data?.filter(request => request.target_id === Number(id)) ?? [];
    const approvals = requests.filter(request => request.state === 'APPROVED' && request.admin.id === me.id);
    const approved = approvals[0];
    const isUnknown = requestsQuery.data === undefined && requestsQuery.isError;
    const isOpened = opened !== null && conversation?.can_view_original === 1 && approved !== undefined;
    const number = caseNumber('CONVERSATION', id);
    const queryClient = useQueryClient();

    // 서버가 준 열람 종료 시각에 원문을 닫는다. 남은 승인이 있으면 다시 열면 된다
    const close = useCallback(() => {
        setOpened(null);
        queryClient.invalidateQueries({queryKey: [requestsUrl]});
    }, [queryClient]);
    useAccessExpiry(opened?.access_until, close);

    return (
        <>
            {isOpened
                ? <AdminPageHeader title="신고 처리" description={<>{number}<MetaSlash/>승인한 대화 구간만 확인할 수 있어요.</>}/>
                : <AdminPageHeader title="신고 상세" description={conversation ? <>{number}<MetaSlash/>최초 확인 {getFirstCheckedAt(conversation.reports) ? '완료' : '대기'}<MetaSlash/>{getReportStatus(conversation)}</> : ' '}/>}
            {itemQuery.isError && <p className={`py-[60px] text-center ${bodySmallClassName} ${secondaryTextClassName}`}>신고를 불러오지 못했어요.</p>}
            {itemQuery.isLoading && <Skeleton className="h-[690px] w-full rounded-[18px]"/>}
            {conversation && (
                <div className="mt-[41px] grid min-h-[700px] items-stretch gap-[23px] min-[1200px]:grid-cols-2">
                    {isOpened ? (
                        <>
                            <MessagesCard opened={opened} approvals={approvals} onClose={() => setOpened(null)}/>
                            <ResultCard opened={opened} onClose={() => setOpened(null)}/>
                        </>
                    ) : (
                        <>
                            <RequestCard conversation={conversation} approved={approved} isUnknown={isUnknown} onOpen={setOpened}/>
                            <HistoryCard key={conversation.id} conversation={conversation} latest={requests[0]} isUnknown={requestsQuery.data === undefined || (me.role !== AdminRole.SUPER && conversation.assigned_admin?.id !== me.id)}/>
                        </>
                    )}
                </div>
            )}
        </>
    );
}
