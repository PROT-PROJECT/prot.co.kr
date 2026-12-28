'use client';

import {useState} from "react";
import ConfirmModal from "@/components/app/ConfirmModal";
import {policyLinkButtonClassName} from "@/components/app/commonClassNames";
import LocationTermsPolicy from "@/components/app/LocationTermsPolicy";
import PolicyOverlay from "@/components/app/PolicyOverlay";

// 위치기반서비스 이용약관 동의 모달. 동의하지 않은 계정이 내 주변보기나 내 위치로 이동을 처음 누를 때 뜬다 (useDeviceLocationRequest)
// 위치정보법은 위치를 쓰기 전에 약관을 밝히고 동의를 받게 하고, 기기의 위치 권한 창은 이 동의를 대신하지 못한다
// Figma 에 없어 공용 확인 모달(ConfirmModal)로 그리고, 약관 글은 화면을 옮기지 않고 위에 겹쳐 띄운다
const policyTitle = '위치기반서비스 이용약관';

// title, description: 비콘 출석처럼 쓰는 곳이 거리 검색과 다를 때 바꾼다
// 비콘 출석 전에 묻는 문구 (AppBeaconCheckIn, BeaconCheckInHelp)
export const BEACON_AGREEMENT_TEXT = {
    title: '비콘으로 출석을 확인할까요?',
    description: '운동을 시작한 뒤 앱 화면이 켜져 있을 때만 헬스장 비콘을 감지해 방문 지점과 시간을 기록해요. 동의하지 않아도 운동 기록은 남길 수 있어요.',
};

// isOpen: 열림 여부, onClose: 동의하지 않고 닫기, onAgree: 동의하기, isAgreePending: 동의를 저장하는 중인지
export default function LocationAgreementModal({isOpen, onClose, onAgree, isAgreePending,
    title = '현재 위치를 사용할까요?',
    description = '가까운 헬스장과 거리를 보여드리기 위해 현재 위치를 사용해요. 동의하지 않아도 헬스장 이름으로 찾을 수 있어요.',
}) {
    const [isPolicyOpen, setIsPolicyOpen] = useState(false);

    return (
        <>
            <ConfirmModal
                isOpen={isOpen}
                onClose={onClose}
                title={title}
                description={description}
                confirmLabel="동의하기"
                onConfirm={onAgree}
                isConfirmDisabled={isAgreePending}
                cancelLabel="닫기"
                onCancel={onClose}
            >
                <button type="button" aria-haspopup="dialog" onClick={() => setIsPolicyOpen(true)} className={policyLinkButtonClassName}>
                    {policyTitle} 보기
                </button>
            </ConfirmModal>
            {isPolicyOpen && <PolicyOverlay Policy={LocationTermsPolicy} label={policyTitle} onClose={() => setIsPolicyOpen(false)}/>}
        </>
    );
}
