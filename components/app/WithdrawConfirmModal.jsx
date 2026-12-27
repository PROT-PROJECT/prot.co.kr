'use client';

import ConfirmModal from "@/components/app/ConfirmModal";
import {formatKoreanDate} from "@/lib/util/utils";

// 7일 복구 기한과 삭제 예정일 (개발 수정 요청서 6쪽)
function getMemberDescription() {
    const eraseDate = formatKoreanDate(new Date(Date.now() + 7 * 86400000));

    return `탈퇴 후 7일 동안 계정을 복구할 수 있어요. ${eraseDate} 이후 계정 정보를 삭제하고 보유한 포인트와 쿠폰은 소멸돼요.`;
}

export default function WithdrawConfirmModal({isOpen, onClose, title, onWithdraw, isWithdrawDisabled, onKeep}) {
    return (
        <ConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            description={getMemberDescription()}
            confirmLabel="계정 탈퇴하기"
            onConfirm={onWithdraw}
            isConfirmDisabled={isWithdrawDisabled}
            cancelLabel="계정 유지하기"
            onCancel={onKeep}
            isDestructive
        />
    );
}
