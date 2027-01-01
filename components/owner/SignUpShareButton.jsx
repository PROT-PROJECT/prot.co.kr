'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import {authButtonLabelClassName} from "@/components/owner/authClassNames";
import TrainerInviteDialog from "@/components/owner/TrainerInviteDialog";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";

// 대표 웹 코드 발급 완료(1:14519)의 [트레이너에게 공유하기]. PROT / Controls (Kind=Share)
// 헬스장 코드는 대표 로그인에 쓰는 값이라 트레이너에게는 따로 발급하는 초대 코드를 보낸다. 트레이너 초대 창(TrainerInviteDialog)을 띄워 발급하고 복사한다
export default function SignUpShareButton() {
    const {isSuccess} = useOwnerCenterQuery();
    const [isInviteOpen, setIsInviteOpen] = useState(false);

    return (
        <div className="min-w-0">
            <button type="button" disabled={!isSuccess} aria-haspopup="dialog" onClick={() => setIsInviteOpen(true)} className={`flex h-[48px] w-full min-w-0 cursor-pointer items-center justify-center gap-[12px] rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] font-semibold ${authButtonLabelClassName} text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] disabled:cursor-default disabled:opacity-40`}>
                트레이너에게 공유하기
                <ThemeImg className="size-[18px] flex-none" src="/images/owner-auth/icon_mail.svg" darkSrc="/images/owner-auth/icon_mail_dark.svg" width={18} height={18} alt=""/>
            </button>
            <TrainerInviteDialog isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)}/>
        </div>
    );
}
