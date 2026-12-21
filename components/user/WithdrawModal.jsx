'use client';

import {useMutation} from "@tanstack/react-query";
import WithdrawConfirmModal from "@/components/app/WithdrawConfirmModal";
import useAuth from "@/hooks/useAuth";
import useGoBack from "@/hooks/useGoBack";
import usersApi from "@/lib/api/usersApi";
import {ONBOARDING_PATH} from "@/lib/util/constants";

export default function WithdrawModal({isOpen, onClose, withdrawReason}) {
    const goBack = useGoBack('/mypage');
    const {logout} = useAuth();

    const withdrawMutation = useMutation({
        mutationFn: () => usersApi.destroy({withdraw_reason: withdrawReason}),
        onSuccess: () => logout({nextPath: ONBOARDING_PATH, replace: true}),
    });

    const isWithdrawDisabled = withdrawMutation.isPending || withdrawMutation.isSuccess;

    return (
        <WithdrawConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            title="PROT 회원 탈퇴"
            isMember
            onWithdraw={() => withdrawMutation.mutate()}
            isWithdrawDisabled={isWithdrawDisabled}
            onKeep={goBack}
        />
    );
}
