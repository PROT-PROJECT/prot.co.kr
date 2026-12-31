'use client';

import {useCallback, useState} from "react";
import Link from "next/link";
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
    bodySmallClassName,
    caseCancelButtonClassName,
    caseCheckboxClassName,
    caseInputClassName,
    caseLabelClassName,
    casePrimaryButtonClassName,
    caseSelectClassName,
    caseTextareaClassName,
    caseNumber,
} from "@/components/admin/AdminCaseParts";
import {PurposeSelect, toOneLine, useAccessExpiry} from "@/components/admin/AdminAccessFields";
import {formatAdminName} from "@/components/admin/adminRoles";
import {borderColorClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {AdminAccessTarget, AdminRole, FormatInquiryType, InquiryType} from "@/enums/types";
import useAdminMe from "@/hooks/useAdminMe";
import axiosInstance from "@/lib/util/axiosInstance";
import {showConfirm} from "@/lib/util/dialog";
import {formatNullableContact} from "@/lib/util/utils";

const url = '/api/admin/inquiries';

const hintClassName = `mt-[10px] ${bodySmallClassName} ${secondaryTextClassName}`;

// datetime-local 칸 값 (브라우저 시간). 서버에는 'Y-m-d H:i:s' 로 보낸다
const toInputDateTime = date => new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
const getDefaultUntil = () => toInputDateTime(new Date(Date.now() + 24 * 60 * 60 * 1000));

function InquiryPhotos({photos, count}) {
    if (photos.length === 0) return <p className={hintClassName}>{count > 0 ? `사진 ${count}장 · 승인을 받아야 볼 수 있어요.` : '첨부한 사진이 없어요.'}</p>;

    return (
        <span className="mt-[8px] flex flex-wrap gap-[8px]">
            {photos.map(photo => (
                <a key={photo.id} href={photo.url} target="_blank" rel="noreferrer" className="block size-[72px] flex-none overflow-hidden rounded-[12px]">
                    <Img className="size-full object-cover" src={photo.url} alt="첨부 사진"/>
                </a>
            ))}
        </span>
    );
}

// 유형, 제목, 내용, 답변 저장. 내용과 답변은 원문을 연 뒤에만 보낸다 (서버는 보낸 칸만 고친다)
function useInquirySave(id, onSaved) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: payload => axiosInstance.patch(`${url}/${id}`, payload),
        onSuccess: async (response, payload) => {
            await Promise.all([
                queryClient.invalidateQueries({queryKey: [url]}),
                queryClient.invalidateQueries({queryKey: [adminMenuCountQueryKey]}),
            ]);
            onSaved?.(payload);
        },
    });
}

// 제목은 원문을 연 뒤에만 보이고 고친다 (form 에 title 이 있을 때)
function TypeAndTitleFields({form, setForm, idPrefix}) {
    return (
        <>
            <label htmlFor={`${idPrefix}-type`} className={`mt-[14px] ${caseLabelClassName}`}>유형</label>
            <select id={`${idPrefix}-type`} value={form.type} onChange={event => setForm({...form, type: event.target.value})} className={`mt-[8px] ${caseSelectClassName}`}>
                {Object.values(InquiryType).map(type => <option key={type} value={type}>{FormatInquiryType[type]}</option>)}
            </select>
            {form.title !== undefined && (
                <>
                    <label htmlFor={`${idPrefix}-title`} className={`mt-[14px] ${caseLabelClassName}`}>제목</label>
                    <input id={`${idPrefix}-title`} value={form.title} maxLength={50} onChange={event => setForm({...form, title: event.target.value})} className={`mt-[8px] ${caseInputClassName}`}/>
                </>
            )}
        </>
    );
}

function OpenedInquiry({inquiry, onClose}) {
    const [form, setForm] = useState({type: inquiry.type, title: inquiry.title, description: inquiry.description, answer: inquiry.answer ?? ''});
    // 답변을 저장하면 문의가 끝나 원문을 닫는다
    const saveMutation = useInquirySave(inquiry.id, payload => {
        if (payload.answer) onClose();
    });

    return (
        <form
            onSubmit={event => {
                event.preventDefault();
                saveMutation.mutate({...form, answer: form.answer === '' ? null : form.answer});
            }}
        >
            <TypeAndTitleFields form={form} setForm={setForm} idPrefix="opened"/>
            <label htmlFor="inquiry-description" className={`mt-[14px] ${caseLabelClassName}`}>내용</label>
            <textarea id="inquiry-description" required value={form.description} maxLength={1000} onChange={event => setForm({...form, description: event.target.value})} className={`mt-[8px] ${caseTextareaClassName}`}/>
            <p className={`mt-[14px] ${caseLabelClassName}`}>첨부 사진</p>
            <InquiryPhotos photos={inquiry.photo_imgs} count={inquiry.photo_count}/>
            <label htmlFor="inquiry-answer" className={`mt-[14px] ${caseLabelClassName}`}>답변</label>
            <textarea id="inquiry-answer" value={form.answer} maxLength={1000} onChange={event => setForm({...form, answer: event.target.value})} className={`mt-[8px] ${caseTextareaClassName}`}/>
            <p className={hintClassName}>답변을 저장하면 문의가 끝나 원문을 다시 열람할 수 없어요. 저장해도 답변 알림은 가지 않아요.</p>
            <div className="mt-[20px] flex gap-[10px]">
                <button type="button" onClick={onClose} className={`w-[174px] flex-none ${caseCancelButtonClassName}`}>열람 종료</button>
                <button type="submit" disabled={saveMutation.isPending || form.title.trim() === ''} className={`flex-1 ${casePrimaryButtonClassName}`}>저장</button>
            </div>
        </form>
    );
}

// 원문을 열지 않고도 할 수 있는 일: 유형 고치기와 삭제
function InquiryManage({inquiry}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    // 고치기 전에는 방금 받은 값을 그대로 보여준다. 답변 저장처럼 다른 곳에서 바뀐 값을 옛 값으로 되돌리지 않는다
    const [draft, setDraft] = useState(null);
    const form = draft ?? {type: inquiry.type};
    const saveMutation = useInquirySave(inquiry.id, () => setDraft(null));
    const destroyMutation = useMutation({
        mutationFn: () => axiosInstance.delete(url, {params: {ids: [inquiry.id]}}),
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: [adminMenuCountQueryKey]});
            router.replace('/admin/inquiries');
        },
    });
    const destroy = async () => {
        const isConfirmed = await showConfirm({title: `${caseNumber('INQUIRY', inquiry.id)} 문의를 삭제할까요?`, description: '삭제한 문의와 첨부 사진은 되돌릴 수 없어요.', confirmLabel: '삭제', isDestructive: true});
        if (isConfirmed) destroyMutation.mutate();
    };

    return (
        <details className="min-w-0 px-[4px]">
            <summary className={`cursor-pointer truncate font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>유형 수정, 삭제</summary>
            <TypeAndTitleFields form={form} setForm={setDraft} idPrefix="manage"/>
            <div className="mt-[14px] flex justify-end gap-[10px]">
                <button type="button" onClick={destroy} disabled={destroyMutation.isPending} className={caseCancelButtonClassName}>삭제</button>
                <button type="button" onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending} className={casePrimaryButtonClassName}>저장</button>
            </div>
        </details>
    );
}

function OriginalCard({inquiry}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const {data: me} = useAdminMe();
    const [purpose, setPurpose] = useState('');
    const [reason, setReason] = useState('');
    const [opened, setOpened] = useState(null);
    // 승인받은 시간이 끝나면 승인으로 열린 연락처와 사진만 다시 가린다. 쓰던 답변은 남긴다
    const closeApproved = useCallback(() => setOpened(current => current && {
        ...current,
        access_until: null,
        photo_imgs: [],
        center_user: {...current.center_user, contact: inquiry.center_user.contact, user: null},
    }), [inquiry.center_user.contact]);
    useAccessExpiry(opened?.access_until, closeApproved);
    const openMutation = useMutation({
        mutationFn: () => axiosInstance.post(`${url}/${inquiry.id}/original`, {purpose, reason: reason.trim()}),
        onSuccess: response => {
            setOpened(response.data.data);
            setReason('');
            return queryClient.invalidateQueries({queryKey: ['/api/admin/access-logs']});
        },
    });

    const canView = inquiry.can_view_original === 1;
    const shown = opened ?? inquiry;
    const isAnonymous = shown.is_anonymous === 1;

    let blockedHint = null;
    if (inquiry.answered_at !== null) blockedHint = '답변을 등록한 문의는 원문을 열람할 수 없어요.';
    else if (inquiry.assigned_admin === null) blockedHint = me.role === AdminRole.SUPER ? '문의 관리에서 담당자를 배정하면 그 담당자가 원문을 열람할 수 있어요.' : '최고 관리자가 담당자를 배정하면 그 담당자가 원문을 열람할 수 있어요.';
    else if (!canView) blockedHint = '배정된 담당자만 원문을 열람할 수 있어요.';

    return (
        <div className="flex min-w-0 flex-col gap-[16px]">
            <AdminCard
                title="일반 문의 열람"
                className="flex min-h-[700px] flex-1 flex-col pb-[36px]!"
                description={inquiry.assigned_admin === null ? '담당자가 배정되지 않은 문의입니다.' : `${formatAdminName(inquiry.assigned_admin)} 담당자에게 배정된 문의입니다.`}
            >
                <div className="mt-[22px]">
                    <AdminInfoRow label="작성자">{isAnonymous ? `${shown.center_user.name} (익명)` : shown.center_user.name}</AdminInfoRow>
                    <AdminInfoRow label="연락처">{formatNullableContact((shown.center_user.user ?? shown.center_user).contact)}</AdminInfoRow>
                </div>

                {opened ? (
                    <>
                        <OpenedInquiry inquiry={opened} onClose={() => setOpened(null)}/>
                        {/* 추가 승인을 받은 뒤 다시 열람한다. 쓰던 답변은 그대로 둔다 */}
                        <PurposeSelect id="inquiry-reopen-purpose" value={purpose} onChange={setPurpose} className="mt-[14px]"/>
                        <div className="mt-[10px] flex gap-[10px]">
                            <input aria-label="다시 열람 사유" value={reason} maxLength={200} onChange={event => setReason(event.target.value)} placeholder="추가 승인을 받았다면 사유를 적어 주세요" className={`flex-1 ${caseInputClassName}`}/>
                            <button type="button" onClick={() => openMutation.mutate()} disabled={purpose === '' || reason.trim() === '' || openMutation.isPending} className={caseCancelButtonClassName}>다시 열람</button>
                        </div>
                    </>
                ) : (
                    <>
                        <PurposeSelect id="inquiry-purpose" value={purpose} onChange={setPurpose} disabled={!canView} className="mt-[27px]"/>
                        <label htmlFor="inquiry-reason" className={`mt-[26px] ${caseLabelClassName}`}>사유</label>
                        <textarea id="inquiry-reason" value={reason} maxLength={200} disabled={!canView} onChange={event => setReason(toOneLine(event.target.value))} placeholder="열람이 필요한 이유를 한 줄로 적어 주세요" className={`mt-[8px] ${caseTextareaClassName}`}/>
                        <AdminNote className="mt-[34px] min-h-[78px]">담당자와 열람 시각, 사유가 기록돼요.<br/>담당자가 바뀌거나 처리가 끝나면 접근이 종료돼요.</AdminNote>
                        {blockedHint && <p className={hintClassName}>{blockedHint}</p>}
                        <div className="mt-auto flex gap-[10px] pt-[24px]">
                            <button type="button" onClick={() => router.push('/admin/inquiries')} className={`w-[174px] flex-none ${caseCancelButtonClassName}`}>취소</button>
                            <button type="button" onClick={() => openMutation.mutate()} disabled={!canView || purpose === '' || reason.trim() === '' || openMutation.isPending} className={`flex-1 ${casePrimaryButtonClassName}`}>사유 기록 후 열람</button>
                        </div>
                    </>
                )}
            </AdminCard>
            {/* 시안에 없는 것: 원문을 열지 않고 하는 수정, 삭제 */}
            {!opened && <InquiryManage inquiry={inquiry}/>}
        </div>
    );
}

// '중요 원문'(신고 대상 대화 구간)은 신고 상세에서 신청한다. 문의의 연락처, 첨부 사진은 다른 관리자가 승인해야 열린다
function ApprovalCard({inquiry}) {
    const [items, setItems] = useState([]);
    const [purpose, setPurpose] = useState('');
    const [reason, setReason] = useState('');
    const [until, setUntil] = useState(getDefaultUntil);
    const [isRequested, setIsRequested] = useState(false);
    const canView = inquiry.can_view_original === 1;
    const reset = () => {
        setItems([]);
        setPurpose('');
        setReason('');
    };
    const requestMutation = useMutation({
        mutationFn: () => axiosInstance.post('/api/admin/access-requests', {
            target_type: AdminAccessTarget.INQUIRY,
            target_id: inquiry.id,
            items,
            purpose,
            reason: reason.trim(),
            requested_until: `${until.replace('T', ' ')}:00`,
        }),
        onSuccess: () => {
            reset();
            setIsRequested(true);
        },
    });

    const options = [
        {value: null, label: '중요 원문', isDisabled: true},
        {value: 'CONTACT', label: '연락처', isDisabled: !canView},
        {value: 'PHOTOS', label: `첨부 사진 ${inquiry.photo_count}장`, isDisabled: !canView || inquiry.photo_count === 0},
    ];
    let buttonLabel = '열람 요청';
    if (items.length === 1) buttonLabel = items[0] === 'PHOTOS' ? '사진 열람 요청' : '연락처 열람 요청';

    return (
        <div className="flex min-w-0 flex-col gap-[16px]">
            <AdminCard title="추가 열람 승인" description="업무에 필요한 항목만 선택해 주세요." className="flex min-h-[700px] flex-1 flex-col pb-[36px]!">
                <div className="mt-[34px]">
                    {options.map(option => (
                        <label key={option.label} className={`flex h-[60px] items-center gap-[10px] ${bodySmallClassName} ${items.includes(option.value) ? 'font-bold' : `font-medium ${secondaryTextClassName}`} ${option.isDisabled ? 'opacity-60' : 'cursor-pointer'}`}>
                            <input
                                type="checkbox"
                                disabled={option.isDisabled}
                                checked={items.includes(option.value)}
                                onChange={event => setItems(event.target.checked ? [...items, option.value] : items.filter(item => item !== option.value))}
                                className={caseCheckboxClassName}
                            />
                            {option.label}
                        </label>
                    ))}
                </div>
                <PurposeSelect id="access-purpose" value={purpose} onChange={setPurpose} disabled={!canView} className="mt-[22px]"/>
                <label htmlFor="access-reason" className={`mt-[22px] ${caseLabelClassName}`}>요청 사유</label>
                <textarea id="access-reason" value={reason} maxLength={200} disabled={!canView} onChange={event => setReason(toOneLine(event.target.value))} className={`mt-[8px] ${caseTextareaClassName}`}/>
                <AdminUntilNote className="mt-[22px]" value={until} onChange={setUntil} disabled={!canView}>승인된 항목만 정해진 시간 동안 확인할 수 있어요.</AdminUntilNote>
                {isRequested && <p className={hintClassName}>승인을 요청했어요. 승인되면 다시 열람해 주세요.</p>}
                <div className="mt-auto flex gap-[10px] pt-[24px]">
                    <button type="button" onClick={reset} className={`w-[174px] flex-none ${caseCancelButtonClassName}`}>취소</button>
                    <button type="button" onClick={() => requestMutation.mutate()} disabled={!canView || items.length === 0 || purpose === '' || reason.trim() === '' || until === '' || requestMutation.isPending} className={`flex-1 ${casePrimaryButtonClassName}`}>{buttonLabel}</button>
                </div>
            </AdminCard>
            {/* 시안에 없는 링크 */}
            <Link href="/admin/access-requests" className={`px-[4px] text-right font-bold ${bodySmallClassName} ${secondaryTextClassName}`}>열람 요청 내역 보기</Link>
        </div>
    );
}

export default function Page() {
    const {id} = useParams();
    const itemQuery = useQuery({
        queryKey: [url, 'detail', id],
        queryFn: async () => (await axiosInstance.get(`${url}/${id}`)).data.data,
    });
    const inquiry = itemQuery.data;

    return (
        <>
            <AdminPageHeader
                title="문의 상세"
                description={inquiry ? <>{caseNumber('INQUIRY', inquiry.id)}<MetaSlash/>{inquiry.center.name}<MetaSlash/>{FormatInquiryType[inquiry.type]}</> : ' '}
            />
            {itemQuery.isError && <p className={`py-[60px] text-center ${bodySmallClassName} ${secondaryTextClassName}`}>문의를 불러오지 못했어요.</p>}
            {itemQuery.isLoading && <Skeleton className="h-[690px] w-full rounded-[18px]"/>}
            {inquiry && (
                <div className="mt-[41px] grid items-stretch gap-[21px] min-[1200px]:grid-cols-2">
                    <OriginalCard inquiry={inquiry}/>
                    <ApprovalCard inquiry={inquiry}/>
                </div>
            )}
        </>
    );
}
