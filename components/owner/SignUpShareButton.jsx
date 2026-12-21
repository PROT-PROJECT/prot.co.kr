'use client';

import ThemeImg from "@/components/ThemeImg";
import {authButtonLabelClassName} from "@/components/owner/authClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {showAlert} from "@/lib/util/dialog";
import {copyToClipboard} from "@/lib/util/utils";

const getShareText = (center) => `${center.name} 트레이너 등록 안내\nPROT 트레이너앱의 마이 > 헬스장 관리 > [헬스장 추가하기] 에서 아래 헬스장 가입 코드를 넣어주세요.\n헬스장 가입 코드: ${center.code}`;

export default function SignUpShareButton() {
    const {data: center, isSuccess} = useOwnerCenterQuery();

    const copyShareText = async () => {
        const isCopied = await copyToClipboard(getShareText(center));
        showAlert(isCopied
            ? {title: '안내 문구를 복사했어요', description: '문자나 카카오톡에 붙여넣어 트레이너에게 보내주세요.'}
            : {title: '복사하지 못했어요', description: `트레이너에게 헬스장 가입 코드를 직접 알려주세요 (${center.code}).`});
    };

    return (
        <button type="button" disabled={!isSuccess} onClick={copyShareText} className={`flex h-[48px] min-w-0 cursor-pointer items-center justify-center gap-[12px] rounded-[10px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] font-semibold ${authButtonLabelClassName} text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] disabled:cursor-default disabled:opacity-40`}>
            <ThemeImg className="size-[18px] flex-none" src="/images/owner-auth/icon_mail.svg" darkSrc="/images/owner-auth/icon_mail_dark.svg" width={18} height={18} alt=""/>
            트레이너에게 공유하기
        </button>
    );
}
