'use client';

import {Suspense, useState} from "react";
import Link from "next/link";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {
    AdminCard,
    AdminCaseTable,
    AdminNote,
    accentTextClassName,
    bodySmallClassName,
    caseCancelButtonClassName,
    caseInputClassName,
    casePrimaryButtonClassName,
    caseNumber,
    formatShortDateTime,
} from "@/components/admin/AdminCaseParts";
import {formatAdminName} from "@/components/admin/adminRoles";
import OwnerListFooter from "@/components/owner/OwnerListFooter";
import {secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {AdminAccessItem, FormatAdminAccessItem, FormatAdminAccessPurpose} from "@/enums/types";
import useAdminMe from "@/hooks/useAdminMe";
import useAdminQuery from "@/hooks/useAdminQuery";
import axiosInstance from "@/lib/util/axiosInstance";
import {showAlert} from "@/lib/util/dialog";
import {formatListCountLabel} from "@/lib/util/utils";

const url = '/api/admin/access-requests';

const stateLabels = {PENDING: '승인 대기', APPROVED: '승인', REJECTED: '거절', EXPIRED: '만료', REASSIGNED: '담당 변경'};
const getItems = request => request.approved_items ?? request.items ?? [];
// 서버 시각 'Y-m-d H:i:s' ↔ datetime-local 칸 값
const toInputValue = value => (value ? value.slice(0, 16).replace(' ', 'T') : '');
const toServerValue = (value, seconds = '00') => `${value.replace('T', ' ')}:${seconds}`;

const getCasePath = request => `/admin/${request.target_type === 'INQUIRY' ? 'inquiries' : 'conversations'}/${request.target_id}`;

// 승인한(승인 전에는 신청한) 항목과 메시지 구간. 항목이 없는 예전 신청은 적어 낸 범위
const getScopeLabel = request => {
    const items = getItems(request);
    if (items.length === 0) return request.scope;
    const from = request.approved_message_from ?? request.message_from;
    const until = request.approved_message_until ?? request.message_until;
    const labels = items.map(item => FormatAdminAccessItem[item]).join(', ');
    const hasMessages = items.includes(AdminAccessItem.ORIGINAL) || items.includes(AdminAccessItem.PHOTOS);
    return hasMessages && from && until ? `${labels} (${formatShortDateTime(from)} – ${formatShortDateTime(until)})` : labels;
};

// 다른 관리자의 신청 내용. 대기 중이면 승인, 거절한다 (본인 신청은 서버도 막는다). 승인, 거절 모두 이유를 남긴다 (I03 3)
// 승인할 때는 신청한 안에서 항목, 메시지 구간, 열람 시간을 줄일 수 있다
function Decision({request}) {
    const queryClient = useQueryClient();
    const [decisionReason, setDecisionReason] = useState('');
    const [items, setItems] = useState(request.items ?? []);
    const [from, setFrom] = useState(toInputValue(request.message_from));
    const [to, setTo] = useState(toInputValue(request.message_until));
    const [expiresAt, setExpiresAt] = useState('');
    const hasRange = request.message_from !== null && (items.includes(AdminAccessItem.ORIGINAL) || items.includes(AdminAccessItem.PHOTOS));
    const mutation = useMutation({
        mutationFn: isApproved => axiosInstance.patch(`${url}/${request.id}`, {
            is_approved: isApproved,
            decision_reason: decisionReason.trim(),
            ...(isApproved && {
                items,
                // 고치지 않은 구간은 보내지 않아 신청한 그대로 승인한다
                ...(hasRange && (from !== toInputValue(request.message_from) || to !== toInputValue(request.message_until)) && {message_from: toServerValue(from), message_until: toServerValue(to, '59')}),
                ...(expiresAt !== '' && {expires_at: toServerValue(expiresAt)}),
            }),
        }),
        onSettled: () => queryClient.invalidateQueries({queryKey: [url]}),
    });
    const isDisabled = decisionReason.trim() === '' || mutation.isPending;

    return (
        <div className={bodySmallClassName}>
            <p className="break-words whitespace-pre-line">{`${formatAdminName(request.admin)} · ${FormatAdminAccessPurpose[request.purpose] ?? '-'} · ${request.reason}\n${getScopeLabel(request)} · ~ ${formatShortDateTime(request.requested_until)}`}</p>
            {request.state === 'PENDING' ? (
                <>
                    <div className="mt-[10px] flex flex-wrap items-end gap-[14px]">
                        {(request.items ?? []).map(item => (
                            <label key={item} className="flex h-[46px] cursor-pointer items-center gap-[8px] font-bold">
                                <input type="checkbox" checked={items.includes(item)} onChange={event => setItems(event.target.checked ? [...items, item] : items.filter(value => value !== item))} className="size-[22px] accent-[var(--prot-color-brand-primary)]"/>
                                {FormatAdminAccessItem[item]}
                            </label>
                        ))}
                        {hasRange && (
                            <>
                                <label className="font-bold">메시지 시작<input type="datetime-local" value={from} onChange={event => setFrom(event.target.value)} className={`mt-[4px] block font-normal ${caseInputClassName}`}/></label>
                                <label className="font-bold">메시지 종료<input type="datetime-local" value={to} onChange={event => setTo(event.target.value)} className={`mt-[4px] block font-normal ${caseInputClassName}`}/></label>
                            </>
                        )}
                        <label className="font-bold">승인 종료 (줄일 때만)<input type="datetime-local" value={expiresAt} onChange={event => setExpiresAt(event.target.value)} className={`mt-[4px] block font-normal ${caseInputClassName}`}/></label>
                    </div>
                    <div className="mt-[10px] flex flex-wrap gap-[8px]">
                        <input aria-label="처리 이유" value={decisionReason} maxLength={200} onChange={event => setDecisionReason(event.target.value)} placeholder="처리 이유" className={`flex-1 ${caseInputClassName}`}/>
                        <button type="button" disabled={isDisabled} onClick={() => mutation.mutate(false)} className={caseCancelButtonClassName}>거절</button>
                        <button type="button" disabled={isDisabled || items.length === 0} onClick={() => mutation.mutate(true)} className={casePrimaryButtonClassName}>승인</button>
                    </div>
                </>
            ) : (
                request.decision_reason && <p className="mt-[10px] break-words">{`처리 이유: ${request.decision_reason}`}</p>
            )}
        </div>
    );
}

function AccessRequestIndex() {
    const {data: me} = useAdminMe();
    const {form, setForm, listQuery, isPageOutOfRange, rows} = useAdminQuery(url, {});
    const [reviewingId, setReviewingId] = useState(null);
    const isLoading = listQuery.isLoading || listQuery.isPlaceholderData || isPageOutOfRange;

    const renderAction = request => {
        const linkClassName = 'cursor-pointer font-bold';
        if (request.admin.id !== me.id) {
            const isPending = request.state === 'PENDING';
            return <button type="button" aria-expanded={reviewingId === request.id} onClick={() => setReviewingId(id => (id === request.id ? null : request.id))} className={`${linkClassName} ${isPending ? accentTextClassName : ''}`}>{isPending ? '승인 검토' : '내용 보기'}</button>;
        }
        if (request.state === 'APPROVED') return <Link href={getCasePath(request)} className={`${linkClassName} ${accentTextClassName}`}>{request.items?.join() === 'PHOTOS' ? '사진 보기' : '열람하기'}</Link>;
        if (request.state === 'PENDING') return '잠김';
        if (request.state === 'REJECTED') return <button type="button" onClick={() => showAlert({title: '거절 사유', description: request.decision_reason})} className={linkClassName}>사유 보기</button>;
        if (request.state === 'EXPIRED') return <Link href={getCasePath(request)} className={linkClassName}>재요청</Link>;
        return '종료';
    };

    // 시안 아래 한 줄: 내가 받은 가장 최근 문의 열람 승인에서 열린 것과 가려진 것
    const approved = rows.find(request => request.admin.id === me.id && request.state === 'APPROVED' && request.items?.length);
    const hidden = approved && [['CONTACT', '작성자 연락처와'], ['PHOTOS', '첨부 사진과']].filter(([item]) => !approved.items.includes(item)).map(([, label]) => label);

    const columns = [
        {key: 'target', label: '사건번호', width: '15%', render: request => <Link href={getCasePath(request)}>{caseNumber(request.target_type, request.target_id)}</Link>},
        {key: 'items', label: '열람 항목', width: '19%', render: getScopeLabel},
        {key: 'created_at', label: '요청 시각', width: '17%', render: request => formatShortDateTime(request.created_at)},
        {key: 'state', label: '상태', width: '16%', render: request => <span className={request.state === 'APPROVED' ? accentTextClassName : ''}>{stateLabels[request.state]}</span>},
        {key: 'expires_at', label: '승인 종료', width: '18%', render: request => (request.expires_at ? formatShortDateTime(request.expires_at) : '—')},
        {key: 'action', label: '열람', width: '15%', render: renderAction},
    ];

    return (
        <>
            <AdminPageHeader title="열람 요청 내역" description="내가 낸 요청과 내가 승인할 수 있는 요청을 확인할 수 있어요."/>
            <AdminCard title="추가 열람 요청" description="담당자가 바뀌거나 처리가 끝나면 남은 시간에 관계없이 열람이 종료됩니다." className="mt-[41px] min-h-[700px]">
                <div className="mt-[36px]">
                    <AdminCaseTable label="열람 요청 목록" columns={columns} rows={rows} isLoading={isLoading} emptyText={listQuery.isError ? '목록을 불러오지 못했어요.' : '열람 요청이 없어요.'} rowClassName="h-[73px]" expandedId={reviewingId} renderExpanded={request => <Decision request={request}/>}/>
                </div>
                <AdminNote className="mt-[50px] py-[23px]!">
                    {approved
                        ? <><span className="mr-[18px]">{caseNumber(approved.target_type, approved.target_id)}</span>{getScopeLabel(approved)}만 승인됐어요. {[...hidden, '중요 원문'].join(' ')}은 계속 가려집니다.</>
                        : '승인된 항목만 정해진 시간 동안 확인할 수 있어요.'}
                </AdminNote>
                <OwnerListFooter
                    countLabel={listQuery.isSuccess && !isLoading ? formatListCountLabel(listQuery.data.meta, '건') : null}
                    page={form.page}
                    lastPage={listQuery.isSuccess ? listQuery.data.meta.last_page : 1}
                    onChangePage={page => setForm({page})}
                    className="pt-[16px]"
                    countClassName="mt-[5px]"
                />
            </AdminCard>
        </>
    );
}

export default function Page() {
    return (
        <Suspense>
            <AccessRequestIndex/>
        </Suspense>
    );
}
