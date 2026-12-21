'use client';

import ConfirmModal from "@/components/app/ConfirmModal";

const memberDescription = '7일 이내 재가입이 불가하며, 7일이 지나면 계정정보가 삭제되고 보유한 포인트와 쿠폰은 소멸됩니다. 탈퇴하시겠습니까?';
const trainerDescription = '7일 이내 재가입이 불가하며, 7일이 지나면 계정정보가 삭제됩니다. 탈퇴하시겠습니까?';

export default function WithdrawConfirmModal({isOpen, onClose, title, onWithdraw, isWithdrawDisabled, onKeep, isMember = false}) {
    return (
        <ConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            description={isMember ? memberDescription : trainerDescription}
            confirmLabel="해지하기"
            onConfirm={onWithdraw}
            isConfirmDisabled={isWithdrawDisabled}
            cancelLabel="유지하기"
            onCancel={onKeep}
            isDestructive
        />
    );
}
