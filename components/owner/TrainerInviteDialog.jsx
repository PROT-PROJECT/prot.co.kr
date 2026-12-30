'use client';

import ConfirmModal from "@/components/app/ConfirmModal";
import {detailBox} from "@/components/app/DialogHost";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {copyToClipboard} from "@/lib/util/utils";
import {showToast} from "@/lib/util/toast";

// 대표 웹 트레이너 초대 창 (Figma 14 트레이너 / 초대 코드 공유)
export default function TrainerInviteDialog({isOpen, onClose}) {
    const {data: center} = useOwnerCenterQuery();

    const copy = async () => {
        if (await copyToClipboard(`PROT 트레이너 앱의 마이 > 헬스장 관리 > 헬스장 추가하기에서 코드 ${center.code} 를 입력해 주세요.`)) showToast('초대 코드를 복사했습니다.');
        onClose();
    };

    return (
        <ConfirmModal isOpen={isOpen} onClose={onClose} title="트레이너 초대" description="초대 코드를 받은 선생님은 트레이너 앱에서 센터에 가입할 수 있습니다." cancelLabel="닫기" onCancel={onClose} confirmLabel="초대 문구 복사" onConfirm={copy} isConfirmDisabled={center === undefined}>
            {center !== undefined && detailBox(`${center.name} · ${center.code}`)}
        </ConfirmModal>
    );
}
