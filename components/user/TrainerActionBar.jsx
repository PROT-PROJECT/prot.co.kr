'use client';

import Link from "next/link";
import ThemeImg from "@/components/ThemeImg";
import useOpenUserConversation from "@/hooks/useOpenUserConversation";
import {boldPrimaryButtonClassName, bottomFadeClassName, fixedBottomClassName, labelLargeClassName} from "@/components/app/commonClassNames";

export default function TrainerActionBar({trainerId}) {
    const openConversationMutation = useOpenUserConversation();

    const isOpeningConversation = openConversationMutation.isPending || openConversationMutation.isSuccess;

    return (
        <div className={`flex items-center gap-[8px] px-[20px] pt-[14px] pb-[calc(22px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
            <button type="button" onClick={() => openConversationMutation.mutate(trainerId)} disabled={isOpeningConversation} className="flex size-[48px] flex-none cursor-pointer items-center justify-center rounded-[48px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
                <ThemeImg className="flex-none" src="/images/user-trainer-profile/icon_message.svg" darkSrc="/images/user-trainer-profile/icon_message_dark.svg" width={20} height={20} alt="메시지"/>
            </button>
            <Link href={`/trainers/${trainerId}/booking`} className={`h-[48px] min-w-0 flex-1 ${boldPrimaryButtonClassName} ${labelLargeClassName}`}>예약하기</Link>
        </div>
    );
}
