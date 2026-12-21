'use client';

import {useState} from "react";
import {useMutation} from "@tanstack/react-query";
import WithdrawConfirmModal from "@/components/app/WithdrawConfirmModal";
import {bodySmallClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useAuth from "@/hooks/useAuth";
import trainerAuthApi from "@/lib/api/trainer/trainerAuthApi";

export default function TrainerWithdrawButton() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const {logout} = useAuth('trainer');

    const withdrawMutation = useMutation({
        mutationFn: () => trainerAuthApi.withdraw(),
        onSuccess: () => logout({replace: true}),
    });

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
