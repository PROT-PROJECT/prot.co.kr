'use client';

import {useId, useState} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {AdminCard, AdminInfoRow, MetaSlash, bodySmallClassName, caseCancelButtonClassName, caseInputClassName, caseLabelClassName, casePrimaryButtonClassName, caseTextareaClassName} from "@/components/admin/AdminCaseParts";
import {fetchAllAdminPages} from "@/components/admin/AdminIndex";
import AdminNavIcon from "@/components/admin/AdminNavIcon";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {borderColorClassName, cardClassName, primaryTextClassName, secondaryTextClassName, settingsCardButtonClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import hqNoticesApi from "@/lib/api/hqNoticesApi";
import {formatDateTime} from "@/lib/util/utils";

const optionClassName = `flex cursor-pointer items-center gap-[8px] rounded-[8px] px-[8px] py-[6px] ${bodySmallClassName} ${primaryTextClassName}`;

// 05.23 처럼 월.일만 보인다
const shortDate = date => date.slice(5).replaceAll('-', '.');
const periodText = (start, end) => `${start ? shortDate(start) : '오늘'} – ${end ? shortDate(end) : '계속'}`;

// 본사 공지 작성. 고른 지점의 대표에게 게시 기간 동안 대표 웹 공지/이벤트 화면에 보이고, 게시 시작일에 알림이 간다. 회원, 트레이너에게는 보이지 않는다
export default function Page() {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {register, handleSubmit, control, reset, setFocus} = useForm({defaultValues: {title: '', body: '', starts_on: '', ends_on: '', isAll: false, center_ids: []}});
    const [title, body, startsOn, isAll, centerIds] = useWatch({control, name: ['title', 'body', 'starts_on', 'isAll', 'center_ids']});
    // 미리보기 때의 입력값. 게시는 이 값을 보내고, 입력을 고치면 비워 다시 미리보게 한다
    const [preview, setPreview] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const {data: centers = []} = useQuery({
        queryKey: ['/api/admin/centers', 'all'],
        queryFn: () => fetchAllAdminPages('/api/admin/centers'),
    });
    const {data: notices} = useQuery({
        queryKey: ['admin', 'hq-notices'],
        queryFn: () => hqNoticesApi.adminIndex().then(response => response.data.data),
    });
    // 서버는 지점을 비워 보내면 모든 지점으로 받는다. 지점을 하나도 안 고른 상태는 게시하지 않는다
    const toTargetIds = value => [value].flat().filter(Boolean).map(Number);
    const targetText = ids => (ids === null ? '모든 지점' : ids.map(id => centers.find(center => center.id === id)?.name ?? `지점 ${id}`).join('·'));
    const selectedIds = toTargetIds(centerIds);
    const isIncomplete = title.trim() === '' || body.trim() === '' || (!isAll && selectedIds.length === 0);

    const refresh = () => queryClient.invalidateQueries({queryKey: ['admin', 'hq-notices']});
    const storeMutation = useMutation({
        // 누른 순간의 내용을 바로 보낸다 (붙잡아 뒀다가 고친 글이 나가지 않게)
        networkMode: 'always',
        mutationFn: values => hqNoticesApi.store({title: values.title, body: values.body, center_ids: values.center_ids, starts_on: values.starts_on || null, ends_on: values.ends_on || null}),
        onSuccess: () => {
            setPreview(null);
            reset();
            refresh();
        },
    });
    const destroyMutation = useMutation({
        networkMode: 'always',
        mutationFn: id => hqNoticesApi.destroy(id),
        onSuccess: () => {
            setDeleting(null);
            refresh();
        },
    });

    const showPreview = values => setPreview({
        title: values.title.trim(),
        body: values.body.trim(),
        center_ids: values.isAll ? null : toTargetIds(values.center_ids),
        starts_on: values.starts_on,
        ends_on: values.ends_on,
    });
    const targetCount = preview === null ? 0 : preview.center_ids?.length ?? centers.length;

    return (
        <>
            <AdminPageHeader title="공지 작성" description="선택한 지점에만 공지를 게시합니다."/>
            <div className="mt-[41px] grid grid-cols-2 gap-[20px]">
                <AdminCard title="공지 내용" description={<>작성자<MetaSlash/>프로티 본사 운영팀</>} className="min-h-[700px] p-[24px]! pt-[22px]!">
                    <form inert={storeMutation.isPending} onSubmit={handleSubmit(showPreview)} onChange={() => setPreview(null)} className="mt-[39px]">
                        <p className={caseLabelClassName}>대상 지점</p>
                        <details className="relative mt-[8px]">
                            <summary className={`flex cursor-pointer list-none items-center justify-between gap-[8px] ${caseInputClassName} [&::-webkit-details-marker]:hidden`}>
                                <span className="truncate">{isAll ? '모든 지점' : selectedIds.length > 0 ? targetText(selectedIds) : '지점을 선택해 주세요'}</span>
                                <AdminNavIcon name="chevronDown" className="size-[16px]"/>
                            </summary>
                            <div className={`absolute z-10 mt-[4px] max-h-[260px] w-full overflow-y-auto rounded-[12px] border p-[8px] shadow-lg ${borderColorClassName} ${surfaceClassName}`}>
                                <label className={optionClassName}><input type="checkbox" {...register('isAll')}/>모든 지점</label>
                                {centers.map(center => <label key={center.id} className={optionClassName}><input type="checkbox" value={center.id} disabled={isAll} {...register('center_ids')}/>{center.name}</label>)}
                            </div>
                        </details>
                        <div className="mt-[24px] grid grid-cols-2 gap-[16px]">
                            <label className={`min-w-0 ${caseLabelClassName}`}>게시 시작<input type="date" {...register('starts_on')} className={`mt-[8px] font-normal ${caseInputClassName}`}/></label>
                            <label className={`min-w-0 ${caseLabelClassName}`}>게시 종료<input type="date" min={startsOn || undefined} {...register('ends_on')} className={`mt-[8px] font-normal ${caseInputClassName}`}/></label>
                        </div>
                        <label htmlFor={`${fieldId}-title`} className={`mt-[27px] ${caseLabelClassName}`}>제목</label>
                        <input id={`${fieldId}-title`} maxLength={100} {...register('title')} className={`mt-[8px] ${caseInputClassName}`}/>
                        <label htmlFor={`${fieldId}-body`} className={`mt-[25px] ${caseLabelClassName}`}>본문</label>
                        <textarea id={`${fieldId}-body`} maxLength={2000} {...register('body')} className={`mt-[8px] ${caseTextareaClassName} h-[172px]!`}/>
                        <button type="submit" disabled={isIncomplete} className={`mt-[3px] w-full ${caseCancelButtonClassName} h-[40px]!`}>미리보기</button>
                    </form>
                </AdminCard>

                <AdminCard title="게시 전 확인" description="발신 주체와 공개 범위를 확인해 주세요." className="flex min-h-[700px] flex-col p-[24px]! pt-[22px]!">
                    <p className="mt-[42px] self-start rounded-[8px] bg-[var(--prot-color-surface-brand-subtle)] px-[10px] py-[3px] text-[12px] font-bold text-[#c52f25] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[#ff8075]">프로티 본사</p>
                    <p className={`mt-[40px] text-[18px] leading-[28px] font-bold wrap-anywhere ${preview ? primaryTextClassName : secondaryTextClassName}`}>{preview?.title ?? '미리보기를 누르면 여기에 보여요.'}</p>
                    <p className={`mt-[24px] min-h-[92px] whitespace-pre-wrap wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>{preview?.body}</p>
                    <div className={`mt-[32px] border-t pt-[19px] ${borderColorClassName}`}>
                        <AdminInfoRow label="발신">프로티 본사 운영팀</AdminInfoRow>
                        {/* 지점이 많아도 잘리지 않고 모두 보여야 확인할 수 있어 줄을 바꾼다 */}
                        <AdminInfoRow label="대상"><span className="block text-right whitespace-normal">{preview ? targetText(preview.center_ids) : '-'}</span></AdminInfoRow>
                        <AdminInfoRow label="게시 기간">{preview ? periodText(preview.starts_on, preview.ends_on) : '-'}</AdminInfoRow>
                    </div>
                    <div className="mt-auto mb-[11px] grid grid-cols-[170fr_323fr] gap-[16px] pt-[24px]">
                        <button type="button" onClick={() => setFocus('title')} className={caseCancelButtonClassName}>수정</button>
                        <button type="button" disabled={preview === null || storeMutation.isPending} onClick={() => storeMutation.mutate(preview)} className={casePrimaryButtonClassName}>{targetCount ? `${targetCount}개 지점에 게시` : '게시'}</button>
                    </div>
                </AdminCard>
            </div>

            {/* 시안에 없는 게시 목록. 고치기 API 가 없어 지우는 곳이 여기뿐이라 아래에 남긴다. ponytail: 최근 20건만 */}
            {(notices ?? []).length > 0 && (
                <div className="mt-[32px] flex flex-col gap-[12px]">
                    <h2 className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>게시한 공지 <span className={`font-normal ${secondaryTextClassName}`}>지점 대표의 대표 웹에만 보여요.</span></h2>
                    {notices.map(notice => (
                        <article key={notice.id} className={`px-[24px] py-[16px] ${cardClassName}`}>
                            <div className="flex items-start justify-between gap-[12px]">
                                <h3 className={`min-w-0 font-bold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{notice.title}</h3>
                                <button type="button" onClick={() => setDeleting(notice)} className={settingsCardButtonClassName}>삭제</button>
                            </div>
                            <p className={`mt-[4px] ${bodySmallClassName} ${secondaryTextClassName}`}>{formatDateTime(notice.created_at, '.')} · {targetText(notice.center_ids?.length ? notice.center_ids : null)} · {periodText(notice.starts_on ?? notice.created_at.slice(0, 10), notice.ends_on)}</p>
                            <p className={`mt-[8px] whitespace-pre-wrap wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{notice.body}</p>
                        </article>
                    ))}
                </div>
            )}

            <ConfirmModal isOpen={deleting !== null} onClose={() => setDeleting(null)} title="본사 공지를 삭제할까요?" description="대표 웹에서 보이지 않게 돼요. 이미 보낸 알림은 남아요." confirmLabel="삭제" onConfirm={() => destroyMutation.mutate(deleting.id)} isConfirmDisabled={destroyMutation.isPending} cancelLabel="닫기" onCancel={() => setDeleting(null)} isDestructive/>
        </>
    );
}
