'use client';

import {useId, useState} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {authInputClassName, authLabelClassName, authSubmitClassName} from "@/components/owner/authClassNames";
import {cardClassName, primaryTextClassName, secondaryTextClassName, settingsCardButtonClassName} from "@/components/owner/ownerClassNames";
import hqNoticesApi from "@/lib/api/hqNoticesApi";
import {fetchAllAdminPages} from "@/components/admin/AdminIndex";
import {formatDateTime} from "@/lib/util/utils";

const textClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 본사 공지 작성. 고른 지점의 대표에게 게시 기간 동안 대표 웹 공지/이벤트 화면에 보이고, 게시 시작일에 알림이 간다. 회원, 트레이너에게는 보이지 않는다
export default function Page() {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {register, handleSubmit, control, reset} = useForm({defaultValues: {title: '', body: '', starts_on: '', ends_on: '', isAll: 'all', center_ids: []}});
    const [title, body, startsOn, endsOn, isAll, centerIds] = useWatch({control, name: ['title', 'body', 'starts_on', 'ends_on', 'isAll', 'center_ids']});
    const [isConfirming, setIsConfirming] = useState(false);
    const {data: centers} = useQuery({
        queryKey: ['/api/admin/centers', 'options'],
        queryFn: () => fetchAllAdminPages('/api/admin/centers'),
    });
    const targetIds = isAll === 'all' ? [] : [centerIds].flat().filter(Boolean).map(Number);
    const targetText = (ids) => ids === null || ids.length === 0 ? '모든 지점' : ids.map(id => (centers ?? []).find(center => center.id === id)?.name ?? `지점 ${id}`).join(', ');
    const periodText = (start, end) => `${start || '오늘'} ~ ${end || '계속'}`;
    const [deleting, setDeleting] = useState(null);

    const {data: notices} = useQuery({
        queryKey: ['admin', 'hq-notices'],
        queryFn: () => hqNoticesApi.adminIndex().then(response => response.data.data),
    });
    const refresh = () => queryClient.invalidateQueries({queryKey: ['admin', 'hq-notices']});
    const storeMutation = useMutation({
        mutationFn: () => hqNoticesApi.store({title: title.trim(), body: body.trim(), center_ids: targetIds.length === 0 ? null : targetIds, starts_on: startsOn || null, ends_on: endsOn || null}),
        onSuccess: () => {
            setIsConfirming(false);
            reset();
            refresh();
        },
    });
    const destroyMutation = useMutation({
        mutationFn: () => hqNoticesApi.destroy(deleting.id),
        onSuccess: () => {
            setDeleting(null);
            refresh();
        },
    });

    const isIncomplete = title.trim() === '' || body.trim() === '' || (isAll === 'pick' && targetIds.length === 0);
    const targetCount = isAll === 'all' ? centers?.length : targetIds.length;

    return (
        <div className="flex max-w-[960px] flex-col gap-[16px]">
            {/* Figma 본사 '지점 공지 작성과 발행 확인' (2186:52771): 왼쪽 작성, 오른쪽 게시 전 확인 */}
            <form onSubmit={handleSubmit(() => setIsConfirming(true))} className="grid gap-[16px] lg:grid-cols-2 lg:items-start">
                <div className={`min-w-0 px-[24px] py-[20px] ${cardClassName}`}>
                    <h2 className={`font-bold ${textClassName} ${primaryTextClassName}`}>공지 내용</h2>
                    <p className={`mt-[4px] ${textClassName} ${secondaryTextClassName}`}>고른 지점의 대표에게 게시 시작일에 알림이 가요. 회원과 트레이너에게는 보이지 않아요.</p>
                    <fieldset className={`mt-[12px] ${textClassName} ${primaryTextClassName}`}>
                        <legend className={authLabelClassName}>대상 지점</legend>
                        <div className="mt-[4px] flex gap-[16px]">
                            <label className="flex items-center gap-[6px]"><input type="radio" value="all" {...register('isAll')}/>모든 지점</label>
                            <label className="flex items-center gap-[6px]"><input type="radio" value="pick" {...register('isAll')}/>선택한 지점</label>
                        </div>
                        {isAll === 'pick' ? (
                            <div className="mt-[8px] flex max-h-[180px] flex-col gap-[6px] overflow-y-auto">
                                {(centers ?? []).map(center => <label key={center.id} className="flex items-center gap-[6px]"><input type="checkbox" value={center.id} {...register('center_ids')}/>{center.name}</label>)}
                            </div>
                        ) : null}
                    </fieldset>
                    <div className="mt-[12px] flex gap-[12px]">
                        <label className={`flex min-w-0 flex-1 flex-col ${authLabelClassName}`}>게시 시작일<input type="date" {...register('starts_on')} className={`mt-[4px] ${authInputClassName}`}/></label>
                        <label className={`flex min-w-0 flex-1 flex-col ${authLabelClassName}`}>게시 종료일<input type="date" min={startsOn || undefined} {...register('ends_on')} className={`mt-[4px] ${authInputClassName}`}/></label>
                    </div>
                    <p className={`mt-[4px] ${textClassName} ${secondaryTextClassName}`}>비우면 오늘부터 계속 게시해요.</p>
                    <label htmlFor={`${fieldId}-title`} className={`mt-[12px] ${authLabelClassName}`}>제목</label>
                    <input id={`${fieldId}-title`} maxLength={100} {...register('title')} className={`mt-[4px] ${authInputClassName}`}/>
                    <label htmlFor={`${fieldId}-body`} className={`mt-[12px] ${authLabelClassName}`}>본문</label>
                    <textarea id={`${fieldId}-body`} rows={6} maxLength={2000} {...register('body')} className={`mt-[4px] ${authInputClassName} !h-auto py-[10px]`}/>
                </div>
                <div className={`min-w-0 px-[24px] py-[20px] ${cardClassName}`}>
                    <h2 className={`font-bold ${textClassName} ${primaryTextClassName}`}>게시 전 확인</h2>
                    <p className={`mt-[4px] ${textClassName} ${secondaryTextClassName}`}>발신 주체와 공개 범위를 확인해 주세요.</p>
                    <p className={`mt-[16px] font-bold wrap-anywhere ${textClassName} ${primaryTextClassName}`}>{title || '제목'}</p>
                    <p className={`mt-[8px] min-h-[96px] whitespace-pre-wrap wrap-anywhere ${textClassName} ${primaryTextClassName}`}>{body || '본문'}</p>
                    <dl className={`mt-[12px] flex flex-col gap-[8px] border-t border-[var(--prot-color-supporting-0f172a-alpha-7)] pt-[12px] ${textClassName} dark:border-[var(--prot-dark-border-default)]`}>
                        {[['발신', '프로티 본사'], ['대상', targetText(targetIds)], ['게시 기간', periodText(startsOn, endsOn)]].map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-[12px]">
                                <dt className={`flex-none ${secondaryTextClassName}`}>{label}</dt>
                                <dd className={`min-w-0 text-right font-semibold wrap-anywhere ${primaryTextClassName}`}>{isAll === 'pick' && targetIds.length === 0 && label === '대상' ? '선택 전' : value}</dd>
                            </div>
                        ))}
                    </dl>
                    <button type="submit" disabled={isIncomplete || storeMutation.isPending} className={`mt-[16px] ${authSubmitClassName}`}>{targetCount ? `${targetCount}개 지점에 게시` : '게시'}</button>
                </div>
            </form>

            {/* ponytail: 최근 20건만 보여 준다. 더 쌓이면 페이지 넘김을 붙인다 */}
            {(notices ?? []).map(notice => (
                <article key={notice.id} className={`px-[24px] py-[16px] ${cardClassName}`}>
                    <div className="flex items-start justify-between gap-[12px]">
                        <h2 className={`min-w-0 font-bold wrap-anywhere ${textClassName} ${primaryTextClassName}`}>{notice.title}</h2>
                        <button type="button" onClick={() => setDeleting(notice)} className={settingsCardButtonClassName}>삭제</button>
                    </div>
                    <p className={`mt-[4px] ${textClassName} ${secondaryTextClassName}`}>{formatDateTime(notice.created_at, '.')} · 프로티 본사</p>
                    <p className={`${textClassName} ${secondaryTextClassName}`}>{targetText(notice.center_ids)} · {periodText(notice.starts_on ?? notice.created_at.slice(0, 10), notice.ends_on)}</p>
                    <p className={`mt-[8px] whitespace-pre-wrap wrap-anywhere ${textClassName} ${primaryTextClassName}`}>{notice.body}</p>
                </article>
            ))}

            <ConfirmModal isOpen={isConfirming} onClose={() => setIsConfirming(false)} title="본사 공지를 올릴까요?" description={`발신: 프로티 본사 / 대상: ${targetText(targetIds)} / 게시: ${periodText(startsOn, endsOn)}`} confirmLabel="올리기" onConfirm={() => storeMutation.mutate()} isConfirmDisabled={storeMutation.isPending} cancelLabel="닫기" onCancel={() => setIsConfirming(false)}/>

            <ConfirmModal isOpen={deleting !== null} onClose={() => setDeleting(null)} title="본사 공지를 삭제할까요?" description="대표 웹에서 보이지 않게 돼요. 이미 보낸 알림은 남아요." confirmLabel="삭제" onConfirm={() => destroyMutation.mutate()} isConfirmDisabled={destroyMutation.isPending} cancelLabel="닫기" onCancel={() => setDeleting(null)} isDestructive/>
        </div>
    );
}
