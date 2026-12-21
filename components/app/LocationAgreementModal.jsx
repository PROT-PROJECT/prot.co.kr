'use client';

import {useState} from "react";
import ConfirmModal from "@/components/app/ConfirmModal";
import {policyLinkButtonClassName} from "@/components/app/commonClassNames";
import LocationTermsPolicy from "@/components/app/LocationTermsPolicy";
import PolicyOverlay from "@/components/app/PolicyOverlay";

const policyTitle = '위치기반서비스 이용약관';

export default function LocationAgreementModal({isOpen, onClose, onAgree, isAgreePending}) {
    const [isPolicyOpen, setIsPolicyOpen] = useState(false);

    return (
        <>
            <ConfirmModal
                isOpen={isOpen}
                onClose={onClose}
                title="현재 위치를 사용할까요?"
                description="가까운 헬스장과 거리를 보여드리기 위해 현재 위치를 사용해요. 동의하지 않아도 헬스장 이름으로 찾을 수 있어요."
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
