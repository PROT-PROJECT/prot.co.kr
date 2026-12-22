'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import useOpenUserConversation from "@/hooks/useOpenUserConversation";
import {boldPrimaryButtonClassName, bottomFadeClassName, fixedBottomClassName, labelLargeClassName} from "@/components/app/commonClassNames";

// 트레이너 프로필(1:7709) 아래 메시지, 예약하기 띠
// 메시지는 Figma 연결이 대화 목록(1:6499)이지만, 그 트레이너와의 대화를 열어(POST /api/conversations, 있으면 그 대화) 그 대화(/messages/{id})로 간다 (12 프론트 연동 1, 정해야할것 12-A)
// 휴직, 퇴사한 트레이너처럼 지금 헬스장에서 대화할 수 없는 트레이너면 서버 문구를 axiosInstance 가 알림으로 띄운다
// 예약하기는 예약(옵션)_회원(1:7841, /trainers/{id}/booking) 으로 간다
// trainerId: 트레이너 id
export default function TrainerActionBar({trainerId}) {
    // 그 트레이너와의 대화를 열고 대화 화면으로 간다 (useOpenUserConversation)
    const openConversationMutation = useOpenUserConversation();

    // 대화 화면으로 옮겨 가기 전까지 다시 누르지 않게 성공한 뒤에도 막아 둔다
    const isOpeningConversation = openConversationMutation.isPending || openConversationMutation.isSuccess;

    return (
        <div className={`flex items-center gap-[8px] px-[20px] pt-[14px] pb-[calc(22px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
            {/* PROT / Icon Button (Kind=Icon Button 27) */}
            <button type="button" onClick={() => openConversationMutation.mutate(trainerId)} disabled={isOpeningConversation} className="flex size-[48px] flex-none cursor-pointer items-center justify-center rounded-[48px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <ThemeImg className="flex-none" src="/images/user-trainer-profile/icon_message.svg" darkSrc="/images/user-trainer-profile/icon_message_dark.svg" width={20} height={20} alt="메시지"/>
            </button>
            <Link href={`/trainers/${trainerId}/booking`} className={`h-[48px] min-w-0 flex-1 ${boldPrimaryButtonClassName} ${labelLargeClassName}`}>예약하기</Link>
        </div>
    );
}
