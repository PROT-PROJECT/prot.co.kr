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

// 탈퇴 확인 모달. Figma 회원탈퇴_modal(1:5674), 다크(31:26266) 342x238.5 기준. 회원 탈퇴(WithdrawModal)와 트레이너 탈퇴(TrainerWithdrawButton)가 같이 쓴다
// Figma 프로토타입: 회원탈퇴(1:5627) 의 탈퇴하기 버튼이 가운데에 띄운다(CENTER, DISSOLVE 0.3초 EASE_OUT). 딤은 검정 65% 이고 누르면 닫힌다(CLOSE_ON_CLICK_OUTSIDE)
// 모양은 공용 확인 모달(ConfirmModal)과 같다. 되돌릴 수 없는 해지하기가 왼쪽 보조 버튼, 유지하기가 오른쪽 주 버튼이다 (isDestructive)
// 탈퇴 요청과 그 뒤 이동, 유지하기의 동작은 쓰는 쪽이 정한다
// isOpen: 열림 여부, onClose: 닫기 (딤을 누르면 부른다), title: 제목 (PROT 회원 탈퇴)
// onWithdraw: 해지하기, isWithdrawDisabled: 해지하기를 누를 수 없는지 (요청 중, 성공 뒤 이동 전), onKeep: 유지하기
// Figma 문구 '탈퇴 시 적립된 포인트는 소멸되며, 30일 이내 재가입이 불가합니다.' 는 포인트 기능이 없고 재가입 막는 기간이 7일이라 서버 정책에 맞춰 고쳤다 (사용자 지시 11-21, 정해야할것 정책-1)
// 스토어 심사는 탈퇴하면 언제 지우는지 알리기를 요구해서 7일 뒤 삭제를 더했다. 지우는 것을 늘어놓지 않고 계정정보로만 적는다 (사용자 지시 12-14, 백엔드 accounts:erase-withdrawn, 정해야할것 16-7)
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
