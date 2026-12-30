'use client';

import {useEffect, useId, useRef, useState} from "react";
import {showAlert} from "@/lib/util/dialog";
import CenterModal from "@/components/app/CenterModal";
import {primaryButtonClassName} from "@/components/app/commonClassNames";

// 트레이너앱 확인, 결과 창. Figma 19 수업 요청 처리(1879:30670 거절 확인 등) 342px. 아이콘 없이 가운데 정렬이고 주 버튼 아래 글자 버튼을 쌓는다
// 공용 확인 창(ConfirmModal)은 아이콘과 좌우 버튼이라 모양이 달라 따로 둔다
const buttonClassName = 'h-[48px] w-full flex-none text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

// openDialog(dialog) 로 열고 dialogProps 를 TrainerDialog 에 넘긴다. 닫는 전환 동안 내용이 남게 닫아도 지우지 않는다
export function useTrainerDialog() {
    const [dialog, setDialog] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    return {
        openDialog: (nextDialog) => {
            // 화면을 떠난 뒤 온 응답은 창을 그릴 곳이 없어 공용 알림으로 알린다
            if (!isMountedRef.current) return showAlert({title: nextDialog.title, description: nextDialog.description});
            setDialog(nextDialog);
            setIsOpen(true);
        },
        dialogProps: {isOpen, onClose: () => setIsOpen(false), dialog},
    };
}

// dialog: {title, description, confirmLabel, cancelLabel?, isCancelDisabled?, onConfirm?, onCancel?, onDismiss?(딤, 기기 뒤로가기로 닫을 때)}
// extra 는 설명 아래에 두는 링크 같은 것. isCancelDisabled 는 시안에는 있고 서버에 없는 동작 자리에 쓴다
export default function TrainerDialog({isOpen, onClose, dialog}) {
    const titleId = useId();

    const answer = (callback) => {
        // 닫히는 전환 동안 또 눌러도 한 번만 처리한다
        if (!isOpen) return;
        onClose();
        callback?.();
    };

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={() => answer(dialog?.onDismiss)}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.65)]"
            labelledBy={titleId}
            panelClassName="flex flex-col gap-[20px] rounded-[var(--prot-shared-cornerradius-24,24px)] bg-[var(--prot-color-surface-default)] px-[24px] pt-[24px] pb-[16px] text-center drop-shadow-[0px_20px_25px_rgba(23,23,23,0.18)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            {dialog !== null && (
                <>
                    <div className="flex flex-col gap-[6px] break-keep text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                        <h2 id={titleId} className="font-semibold tracking-[-0.015em] text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)]">{dialog.title}</h2>
                        <p className="font-normal whitespace-pre-line wrap-anywhere tracking-[-0.03em] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]">{dialog.description}</p>
                    </div>
                    {dialog.extra}
                    <div className="flex flex-col">
                        <button type="button" onClick={() => answer(dialog.onConfirm)} className={`${primaryButtonClassName} ${buttonClassName}`}>{dialog.confirmLabel}</button>
                        {dialog.cancelLabel && (
                            <button type="button" disabled={dialog.isCancelDisabled} onClick={() => answer(dialog.onCancel)} className={`${buttonClassName} cursor-pointer font-medium disabled:cursor-default disabled:opacity-40 text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{dialog.cancelLabel}</button>
                        )}
                    </div>
                </>
            )}
        </CenterModal>
    );
}
