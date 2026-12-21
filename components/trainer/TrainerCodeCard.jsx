'use client';

import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import {captionClassName, cardClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import useAuth from "@/hooks/useAuth";
import {showAlert} from "@/lib/util/dialog";
import {copyToClipboard} from "@/lib/util/utils";

const copyButtonClassName = `flex h-[37px] w-[41px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-100,100px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] px-[7px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] disabled:cursor-default dark:border-[var(--prot-dark-border-default)] ${primaryTextClassName}`;

export default function TrainerCodeCard() {
    const {user: me, isAuthenticated} = useAuth('trainer');
    const isLoading = !isAuthenticated;

    const copyCode = async () => {
        const isCopied = await copyToClipboard(me.trainer_code);
        showAlert({title: isCopied ? '코드를 복사했어요' : '코드를 복사하지 못했어요. 코드를 직접 알려 주세요'});
    };

    return (
        <section aria-busy={isLoading || undefined} className={`mt-[2.59px] flex flex-col gap-[var(--prot-shared-itemspacing-12,12px)] px-[13.571px] pt-[15.961px] pb-[13.571px] ${cardClassName}`}>
            <div className="flex items-center gap-[var(--prot-shared-itemspacing-12,12px)]">
                <span className="flex size-[38px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-12,12px)] bg-[var(--prot-color-surface-canvas)] p-[10px] dark:bg-[var(--prot-dark-background-secondary)]">
                    <ThemeImg className="flex-none" src="/images/trainer-users/icon_link.svg" darkSrc="/images/trainer-users/icon_link_dark.svg" width={18} height={18} alt=""/>
                </span>
                <h3 className={`min-w-0 flex-1 font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`}>회원에게 코드 공유</h3>
                <button type="button" disabled={isLoading} onClick={copyCode} className={copyButtonClassName}>복사</button>
            </div>

            <div className="flex flex-col gap-[var(--prot-shared-itemspacing-4,4px)]">
                <p className={`font-bold ${captionClassName} ${secondaryTextClassName}`}>내 코드</p>
                {isLoading && <Skeleton className="my-[4px] h-[24px] w-[88px] rounded-[6px]"/>}
                {!isLoading && (
                    <p className="font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{me.trainer_code}</p>
                )}
                <p className={`pt-[1.46px] pb-[0.54px] font-normal ${captionClassName} ${secondaryTextClassName}`}>
                    회원앱 → 트레이너 → 우측 상단의 + 아이콘<br/>
                    코드 입력 후 등록 완료
                </p>
            </div>
        </section>
    );
}
