'use client';

import {useId, useState} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {authInputClassName, authLabelClassName, authSubmitClassName} from "@/components/owner/authClassNames";
import {cardClassName, primaryTextClassName, secondaryTextClassName, settingsCardButtonClassName} from "@/components/owner/ownerClassNames";
import hqNoticesApi from "@/lib/api/hqNoticesApi";
import {formatDateTime} from "@/lib/util/utils";

const textClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

// 본사 공지 작성. 올리면 모든 대표에게 알림이 가고 대표 웹 공지/이벤트 화면에 보인다. 회원, 트레이너에게는 보이지 않는다
export default function Page() {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {register, handleSubmit, control, reset} = useForm({defaultValues: {title: '', body: ''}});
    const [title, body] = useWatch({control, name: ['title', 'body']});
    const [deleting, setDeleting] = useState(null);

    const {data: notices} = useQuery({
        queryKey: ['admin', 'hq-notices'],
        queryFn: () => hqNoticesApi.adminIndex().then(response => response.data.data),
    });
    const refresh = () => queryClient.invalidateQueries({queryKey: ['admin', 'hq-notices']});
    const storeMutation = useMutation({
        mutationFn: () => hqNoticesApi.store({title: title.trim(), body: body.trim()}),
        onSuccess: () => {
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

    return (
        <div className="flex max-w-[720px] flex-col gap-[16px]">
            <form onSubmit={handleSubmit(() => storeMutation.mutate())} className={`px-[24px] py-[20px] ${cardClassName}`}>
                <p className={`${textClassName} ${secondaryTextClassName}`}>올리면 모든 대표에게 알림이 가요. 회원과 트레이너에게는 보이지 않아요.</p>
                <label htmlFor={`${fieldId}-title`} className={`mt-[12px] ${authLabelClassName}`}>제목</label>
                <input id={`${fieldId}-title`} maxLength={100} {...register('title')} className={`mt-[4px] ${authInputClassName}`}/>
                <label htmlFor={`${fieldId}-body`} className={`mt-[12px] ${authLabelClassName}`}>내용</label>
                <textarea id={`${fieldId}-body`} rows={6} maxLength={2000} {...register('body')} className={`mt-[4px] ${authInputClassName} !h-auto py-[10px]`}/>
                <button type="submit" disabled={title.trim() === '' || body.trim() === '' || storeMutation.isPending} className={`mt-[16px] ${authSubmitClassName}`}>대표에게 올리기</button>
            </form>

            {/* ponytail: 최근 20건만 보여 준다. 더 쌓이면 페이지 넘김을 붙인다 */}
            {(notices ?? []).map(notice => (
                <article key={notice.id} className={`px-[24px] py-[16px] ${cardClassName}`}>
                    <div className="flex items-start justify-between gap-[12px]">
                        <h2 className={`min-w-0 font-bold wrap-anywhere ${textClassName} ${primaryTextClassName}`}>{notice.title}</h2>
                        <button type="button" onClick={() => setDeleting(notice)} className={settingsCardButtonClassName}>삭제</button>
                    </div>
                    <p className={`mt-[4px] ${textClassName} ${secondaryTextClassName}`}>{formatDateTime(notice.created_at, '.')}</p>
                    <p className={`mt-[8px] whitespace-pre-wrap wrap-anywhere ${textClassName} ${primaryTextClassName}`}>{notice.body}</p>
                </article>
            ))}

            <ConfirmModal isOpen={deleting !== null} onClose={() => setDeleting(null)} title="본사 공지를 삭제할까요?" description="대표 웹에서 보이지 않게 돼요. 이미 보낸 알림은 남아요." confirmLabel="삭제" onConfirm={() => destroyMutation.mutate()} isConfirmDisabled={destroyMutation.isPending} cancelLabel="닫기" onCancel={() => setDeleting(null)} isDestructive/>
        </div>
    );
}
