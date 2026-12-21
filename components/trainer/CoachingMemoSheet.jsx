'use client';

import {useId, useState} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import {
    characterCountClassName,
    inputSheetCancelButtonClassName,
    inputSheetDescriptionClassName,
    inputSheetPanelClassName,
    inputSheetSubmitButtonClassName,
    inputSheetTitleClassName,
    textareaBorderClassName,
    textareaFieldClassName,
} from "@/components/trainer/trainerClassNames";
import trainerUsersApi from "@/lib/api/trainer/trainerUsersApi";
import {COACHING_MEMO_MAX_LENGTH} from "@/lib/util/constants";

export default function CoachingMemoSheet({isOpen, onClose, centerUserId, memo}) {
    const titleId = useId();
    const queryClient = useQueryClient();
    const savedMemo = (memo ?? '').replaceAll('\r\n', '\n');
    const [draft, setDraft] = useState(savedMemo);

    const [wasOpen, setWasOpen] = useState(isOpen);
    if (isOpen !== wasOpen) {
        setWasOpen(isOpen);
        if (isOpen) setDraft(savedMemo);
    }

    const saveMutation = useMutation({
        mutationFn: (coachingMemo) => trainerUsersApi.updateCoachingMemo(centerUserId, {coaching_memo: coachingMemo}),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ['trainer', 'users']});
            onClose();
        },
    });

    const isChanged = draft.trim() !== savedMemo;

    const closeSheet = () => {
        if (!saveMutation.isPending) onClose();
    };

    return (
        <BottomSheet isOpen={isOpen} onClose={closeSheet} dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={inputSheetPanelClassName}>
            <SheetHandle onClose={closeSheet} className="top-[2px]"/>

            <div className="flex w-full flex-col gap-[6px] text-center">
                <h2 id={titleId} className={inputSheetTitleClassName}>코칭 메모</h2>
                <p className={inputSheetDescriptionClassName}>회원에게는 보이지 않고 센터 대표님만 볼 수 있어요.</p>
            </div>

            <div className="flex w-full flex-col gap-[6px]">
                <textarea
                    aria-labelledby={titleId}
                    value={draft}
                    maxLength={COACHING_MEMO_MAX_LENGTH}
                    onChange={event => setDraft(event.target.value)}
                    placeholder="회원의 목표, 몸 상태, 수업 때 신경 쓸 점을 적어주세요."
                    className={`min-h-[160px] max-h-[40dvh] overflow-y-auto select-text ${textareaFieldClassName} ${textareaBorderClassName}`}
                />
                <p className={characterCountClassName}>{`${draft.length} / ${COACHING_MEMO_MAX_LENGTH}`}</p>
            </div>

            <div className="flex w-full items-start gap-[8px]">
                <button type="button" onClick={closeSheet} disabled={saveMutation.isPending} className={`${inputSheetCancelButtonClassName} disabled:cursor-default`}>취소</button>
                <button type="button" disabled={!isChanged || saveMutation.isPending} onClick={() => saveMutation.mutate(draft)} className={inputSheetSubmitButtonClassName}>저장하기</button>
            </div>
        </BottomSheet>
    );
}
