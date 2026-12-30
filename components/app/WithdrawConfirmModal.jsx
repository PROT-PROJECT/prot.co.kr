'use client';

import ConfirmModal from "@/components/app/ConfirmModal";
import {formatKoreanDate} from "@/lib/util/utils";

// 7일 복구 기한과 삭제 예정일 (개발 수정 요청서 6쪽)
function getMemberDescription() {
    const eraseDate = formatKoreanDate(new Date(Date.now() + 7 * 86400000));

    return `7일 이내에는 계정을 복구할 수 있어요.\n${eraseDate}에 계정이 삭제돼요.`;
}

export default function WithdrawConfirmModal({isOpen, onClose, title, onWithdraw, isWithdrawDisabled, onKeep}) {
    return (
        <ConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            description={getMemberDescription()}
            confirmLabel="탈퇴하기"
            onConfirm={onWithdraw}
            isConfirmDisabled={isWithdrawDisabled}
            cancelLabel="유지하기"
            onCancel={onKeep}
            isDestructive
        />
    );
}
