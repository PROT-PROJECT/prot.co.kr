'use client';

import {useState} from "react";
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
    // 닫힌 창도 화면에 미리 그려지므로 시각이 든 문구는 열 때 만든다 (빌드 시각이 남아 어긋나지 않게)
    const [description, setDescription] = useState('');
    if (isOpen && !description) setDescription(getMemberDescription());

    return (
        <ConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            description={description}
            confirmLabel="탈퇴하기"
            onConfirm={onWithdraw}
            isConfirmDisabled={isWithdrawDisabled}
            cancelLabel="유지하기"
            onCancel={onKeep}
            isDestructive
        />
    );
}
