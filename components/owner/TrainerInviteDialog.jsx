'use client';

import {useMutation, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {detailBox} from "@/components/app/DialogHost";
import useOwnerCenterQuery, {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {showConfirm} from "@/lib/util/dialog";
import {copyToClipboard, formatDateTime, getMinutesUntil} from "@/lib/util/utils";
import {showToast} from "@/lib/util/toast";

// 대표 웹 트레이너 초대 창 (Figma 14 트레이너 / 초대 코드 공유)
export default function TrainerInviteDialog({isOpen, onClose}) {
    const queryClient = useQueryClient();
    const {data: center} = useOwnerCenterQuery();
    // null 은 발급한 적이 없음. 초대 코드를 내려주지 않는 서버(undefined)는 헬스장 코드를 그대로 쓴다
    const code = center?.trainer_invite_code === undefined ? center?.code : center.trainer_invite_code;
    const expiresAt = center?.trainer_invite_expires_at;
    const isExpired = Boolean(code) && Boolean(expiresAt) && getMinutesUntil(expiresAt) <= 0;
    const canCopy = Boolean(code) && !isExpired;

    const issueMutation = useMutation({
        mutationFn: () => ownerCentersApi.issueTrainerInviteCode(),
        onSuccess: () => queryClient.invalidateQueries({queryKey: ownerCenterQueryKey}),
    });

    // 복사와 새 발급은 따로다. 복사는 만료 시각을 바꾸지 않는다
    const copy = async () => {
        if (!await copyToClipboard(`PROT 트레이너 앱의 마이 > 헬스장 관리 > 헬스장 추가하기에서 코드 ${code} 를 입력해 주세요.`)) {
            showToast('복사하지 못했어요. 코드를 직접 복사해 주세요.');
            return;
        }
        showToast('초대 코드를 복사했습니다.');
        onClose();
    };
    const issue = async () => {
        const isConfirmed = await showConfirm({
            title: '새 코드를 발급할까요?',
            description: '새 코드를 발급하면 이전 코드는 바로 만료돼요. 이미 초대 문구를 보냈다면 새 코드를 다시 보내 주세요.',
            confirmLabel: '새 코드 발급',
            cancelLabel: '취소',
        });
        if (isConfirmed) issueMutation.mutate();
    };

    const getDetail = () => {
        if (!code) return `${center.name}\n발급한 초대 코드가 없어요. 새 코드를 발급하면 7일 동안 가입할 수 있어요.`;
        const period = expiresAt
            ? (isExpired ? `${formatDateTime(expiresAt, '.')} 에 만료됐어요. 새 코드를 발급해 주세요.` : `${formatDateTime(expiresAt, '.')} 까지 가입할 수 있어요.`)
            : '';

        return [`${center.name} · ${code}`, period, !isExpired && '초대할 트레이너에게만 코드를 공유하세요.'].filter(Boolean).join('\n');
    };

    return (
        <ConfirmModal isOpen={isOpen} onClose={onClose} title="트레이너 초대" description="초대 코드를 받은 선생님은 트레이너 앱에서 센터에 가입할 수 있습니다." cancelLabel="닫기" onCancel={onClose}
                      confirmLabel={canCopy ? '초대 문구 복사' : '새 코드 발급'} onConfirm={canCopy ? copy : issue} isConfirmDisabled={center === undefined || issueMutation.isPending}>
            {center !== undefined && detailBox(getDetail())}
            {canCopy && center?.trainer_invite_code !== undefined && (
                <button type="button" onClick={issue} disabled={issueMutation.isPending} className="mt-[8px] cursor-pointer font-semibold underline text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-primary)] disabled:cursor-default dark:text-[color:var(--prot-dark-text-primary)]">새 코드 발급</button>
            )}
        </ConfirmModal>
    );
}
