'use client';

import {useState} from "react";
import Link from "next/link";
import {useMutation} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import TrainerDialog from "@/components/trainer/TrainerDialog";
import MenuRowContent from "@/components/app/MenuRowContent";
import ReasonRadioGroup from "@/components/app/ReasonRadioGroup";
import {menuRowClassName} from "@/components/app/commonClassNames";
import {FormatTrainerWithdrawReason} from "@/enums/types";
import useAuth from "@/hooks/useAuth";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";

// 트레이너앱 계정 관리의 회원 탈퇴 행. 개발·디자인 수정 요청서 6쪽: 사유(선택) → 최종 확인
// '다음'과 '건너뛰기'는 모두 최종 확인을 연다. 탈퇴 뒤에는 로그인 정보를 지우고 트레이너 로그인으로 간다 (replace)
const RESTORE_DAYS = 7;

export default function TrainerWithdrawButton() {
    const [step, setStep] = useState(null);
    const [reason, setReason] = useState(null);
    const {logout} = useAuth('trainer');

    const withdrawMutation = useMutation({
        // 오프라인에서 보류했다가 나중에 탈퇴가 전송되지 않게 바로 실패시킨다
        networkMode: 'always',
        mutationFn: () => trainerAuthApi.withdraw({withdraw_reason: reason}),
        onSuccess: () => logout({replace: true}),
    });

    const close = () => setStep(null);
    const open = () => {
        setReason(null);
        setStep('reason');
    };

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-expanded={step !== null} onClick={open} disabled={withdrawMutation.isPending || withdrawMutation.isSuccess} className={`${menuRowClassName} disabled:cursor-default`}>
                <MenuRowContent label="회원 탈퇴"/>
            </button>

            <ConfirmModal
                isOpen={step === 'reason'}
                onClose={close}
                title="탈퇴 사유를 알려주세요 (선택)"
                confirmLabel="다음"
                onConfirm={() => setStep('confirm')}
                cancelLabel="건너뛰기"
                onCancel={() => {
                    setReason(null);
                    setStep('confirm');
                }}
            >
                <ReasonRadioGroup labels={FormatTrainerWithdrawReason} value={reason} onChange={setReason} ariaLabel="탈퇴 사유" className="w-full gap-[12px]" optionClassName="before:-inset-y-[6px]"/>
            </ConfirmModal>

            <TrainerDialog
                isOpen={step === 'confirm'}
                onClose={close}
                dialog={{
                    title: '트레이너 계정을 탈퇴할까요?',
                    description: `탈퇴 후 ${RESTORE_DAYS}일 안에 계정을 복구할 수 있어요. 복구 기간이 지나면 개인정보를 삭제해요. 퇴사한 센터의 권한은 복구되지 않아요. 한 곳에서만 퇴사했다면 헬스장 관리에서 소속을 변경해 주세요.`,
                    extra: <Link href="/trainer/mypage/gyms" className="text-[length:var(--prot-bodysmall-fontsize)] underline text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">한 곳에서만 퇴사했다면 헬스장 관리로 이동</Link>,
                    confirmLabel: '계정 탈퇴하기',
                    cancelLabel: '계정 유지하기',
                    onConfirm: () => withdrawMutation.mutate(),
                }}
            />
        </>
    );
}
