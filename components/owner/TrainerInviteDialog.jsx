'use client';

import ConfirmModal from "@/components/app/ConfirmModal";
import {detailBox} from "@/components/app/DialogHost";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {copyToClipboard, formatDate} from "@/lib/util/utils";
import {showToast} from "@/lib/util/toast";

// 대표 웹 트레이너 초대 창 (Figma 14 트레이너 / 초대 코드 공유)
export default function TrainerInviteDialog({isOpen, onClose}) {
    const {data: center} = useOwnerCenterQuery();

    const copy = async () => {
        if (!await copyToClipboard(`PROT 트레이너 앱의 마이 > 헬스장 관리 > 헬스장 추가하기에서 코드 ${center.code} 를 입력해 주세요.`)) {
            showToast('복사하지 못했어요. 코드를 직접 복사해 주세요.');
            return;
        }
        // 초대 기간은 복사한 때부터 다시 센다. 복사는 누른 그 자리에서 해야 해(브라우저 제한) 요청은 뒤에 보낸다
        try {
            await ownerCentersApi.renewTrainerInvite();
            showToast('초대 코드를 복사했습니다.');
            onClose();
        } catch {
            showToast('초대 기간을 다시 열지 못했어요. 잠시 후 다시 복사해 주세요.');
        }
    };

    return (
        <ConfirmModal isOpen={isOpen} onClose={onClose} title="트레이너 초대" description="초대 코드를 받은 선생님은 트레이너 앱에서 센터에 가입할 수 있습니다." cancelLabel="닫기" onCancel={onClose} confirmLabel="초대 문구 복사" onConfirm={copy} isConfirmDisabled={center === undefined}>
            {/* 발급일과 공유 안내는 원래 창에 있던 것이라 남긴다 (예비 시안) */}
            {center !== undefined && detailBox(`${center.name} · ${center.code}\n발급일 ${formatDate(center.created_at, '.')}\n복사한 날부터 7일 동안 가입할 수 있어요.\n초대할 트레이너에게만 코드를 공유하세요.`)}
        </ConfirmModal>
    );
}
