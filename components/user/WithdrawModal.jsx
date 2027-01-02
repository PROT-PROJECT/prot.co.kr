'use client';

import {useRouter} from "next/navigation";
import {useMutation} from "@tanstack/react-query";
import WithdrawConfirmModal, {getRecoveryDeadline} from "@/components/app/WithdrawConfirmModal";
import useAuth from "@/hooks/useAuth";
import useGoBack from "@/hooks/useGoBack";
import usersApi from "@/lib/api/usersApi";
import {ONBOARDING_PATH} from "@/lib/util/constants";
import {showConfirm} from "@/lib/util/dialog";
import {isNetworkOrServerError} from "@/lib/util/utils";

// isOpen: 열림 여부, onClose: 닫기 (딤을 누르면 부른다), withdrawReason: 고른 탈퇴 사유 (WithdrawReason, 고르지 않았으면 null)
export default function WithdrawModal({isOpen, onClose, withdrawReason}) {
    const goBack = useGoBack('/mypage');
    const {logout} = useAuth();
    const router = useRouter();

    const withdrawMutation = useMutation({
        mutationFn: () => usersApi.destroy({withdraw_reason: withdrawReason}, {skipErrorPage: true}),
        onSuccess: async () => {
            onClose();
            await showConfirm({
                title: '회원 탈퇴가 접수됐어요',
                description: `${getRecoveryDeadline()} 이후에 계정이 삭제돼요.\n그 전까지 다시 로그인하면 복구할 수 있어요.`,
                cancelLabel: null, confirmLabel: '시작 화면으로',
            });
            logout({nextPath: ONBOARDING_PATH, replace: true});
        },
        onError: async (error) => {
            if (!isNetworkOrServerError(error)) return;

            onClose();
            const isCheckingAccount = await showConfirm({
                title: '탈퇴를 완료하지 못했어요',
                description: '계정 상태를 다시 확인해 주세요.\n같은 문제가 반복되면 센터에 문의해 주세요.',
                cancelLabel: '닫기', confirmLabel: '계정 확인',
            });
            if (isCheckingAccount) router.push('/mypage');
        },
    });

    // 성공한 뒤에도(isSuccess) 온보딩으로 넘어갈 때까지 막는다
    const isWithdrawDisabled = withdrawMutation.isPending || withdrawMutation.isSuccess;

    return (
        <WithdrawConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            title="프로티 계정을 탈퇴할까요?"
            onWithdraw={() => withdrawMutation.mutate()}
            isWithdrawDisabled={isWithdrawDisabled}
            onKeep={goBack}
        />
    );
}
