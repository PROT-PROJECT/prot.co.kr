'use client';

import ConfirmModal from "@/components/app/ConfirmModal";
import {formatKoreanDate, formatTime} from "@/lib/util/utils";

// 7일 복구 기한 (개발 수정 요청서 6쪽). 삭제는 기한이 지난 뒤 정기 작업에서 하므로 삭제일을 기한 날짜로 적지 않는다
export function getRecoveryDeadline() {
    const deadline = new Date(Date.now() + 7 * 86400000);

    return `${formatKoreanDate(deadline)} ${formatTime(deadline)}`;
}

function getMemberDescription() {
    return `7일 이내에는 계정을 복구할 수 있어요.\n${getRecoveryDeadline()} 이후에 계정이 삭제돼요.`;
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
