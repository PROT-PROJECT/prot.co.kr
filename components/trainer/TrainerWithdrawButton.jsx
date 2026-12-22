'use client';

import {useState} from "react";
import {useMutation} from "@tanstack/react-query";
import WithdrawConfirmModal from "@/components/app/WithdrawConfirmModal";
import {bodySmallClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useAuth from "@/hooks/useAuth";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";

// 트레이너앱 마이(1:8441) 의 트레이너 탈퇴 글자 버튼과 확인 모달
// Figma 트레이너 마이에 탈퇴 메뉴가 없어 회원 마이의 회원 탈퇴 글자 버튼과 회원탈퇴_modal(1:5674) 모양으로 만들었다. 이대로 정했다 (App Store 심사 지침 5.1.1(v), 사용자 지시 12-01, 확정된 것 16-6 일부)
// 트레이너 표에는 탈퇴 사유 칸이 없어 회원처럼 사유를 고르는 화면을 거치지 않고 모달만 띄운다
// 해지하기는 DELETE /api/trainer/trainers 로 탈퇴한 뒤 로그인 정보를 지우고 트레이너 로그인으로 간다. 탈퇴로 흐름이 끝나서 기록을 바꿔(replace) 간다
// 유지하기는 모달을 닫는다 (마이에서 바로 띄워서 돌아갈 화면이 없다)

export default function TrainerWithdrawButton() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const {logout} = useAuth('trainer');

    const withdrawMutation = useMutation({
        mutationFn: () => trainerAuthApi.withdraw(),
        onSuccess: () => logout({replace: true}),
    });

    // 성공한 뒤에도(isSuccess) 로그인 화면으로 넘어갈 때까지 막는다
    const isWithdrawDisabled = withdrawMutation.isPending || withdrawMutation.isSuccess;

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-expanded={isModalOpen} onClick={() => setIsModalOpen(true)} className="relative flex w-full cursor-pointer items-center px-[8px] py-[4px] text-left before:absolute before:inset-x-0 before:-top-[4px] before:-bottom-[12px]">
                <span className={`min-w-0 flex-1 font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>트레이너 탈퇴</span>
            </button>

            <WithdrawConfirmModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="PROT 트레이너 탈퇴"
                onWithdraw={() => withdrawMutation.mutate()}
                isWithdrawDisabled={isWithdrawDisabled}
                onKeep={() => setIsModalOpen(false)}
            />
        </>
    );
}
