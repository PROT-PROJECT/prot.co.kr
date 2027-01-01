'use client';

import {useId, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BottomSheet from "@/components/app/BottomSheet";
import MenuRowContent from "@/components/app/MenuRowContent";
import SheetHandle from "@/components/app/SheetHandle";
import {menuRowClassName} from "@/components/app/commonClassNames";
import supportApi from "@/lib/api/supportApi";
import {PROT_EMAIL, PROT_KAKAO_CHAT_URL, PROT_PHONE} from "@/lib/util/constants";

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const rowClassName = 'flex w-full items-center gap-[12px] rounded-[18px] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[16px] py-[12px] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]';

const iconBoxClassName = 'flex size-[40px] flex-none items-center justify-center rounded-[12px]';

function SupportRow({icon, label, detail, href, linkProps}) {
    const content = (
        <>
            {icon}
            <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <span className={`font-semibold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] ${primaryTextClassName}`}>{label}</span>
                <span className={`font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{href === null ? '준비 중이에요' : detail}</span>
            </span>
        </>
    );

    if (href === null) return <div className={rowClassName}>{content}</div>;

    return (
        <a href={href} {...linkProps} className={`${rowClassName} cursor-pointer`}>
            {content}
            <ThemeImg className="flex-none" src="/images/app-common/icon_chevron_right.svg" darkSrc="/images/app-common/icon_chevron_right_dark.svg" width={18} height={18} alt=""/>
        </a>
    );
}

// channels: 본사가 저장한 채널. 저장한 적이 없거나 받지 못하면 전화와 카카오톡을 보여 준다
function SupportSheet({isOpen, onClose, channels}) {
    const titleId = useId();

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-supporting-fcfcfc)] pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[0px_-8px_30px_0px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            <SheetHandle onClose={onClose}/>

            <div className="px-[20px] pt-[40px]">
                <h2 id={titleId} className={`font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>고객센터</h2>
                <p className={`mt-[4px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>앱을 이용하다 오류나 불편한 점이 있으면 PROT에 알려주세요.</p>
            </div>

            <div className="mx-[20px] mt-[16px] flex flex-col gap-[8px]">
                {channels?.phone_enabled !== 0 && (
                    <SupportRow
                        icon={(
                            <span className={`${iconBoxClassName} bg-[var(--prot-color-surface-brand-subtle)] dark:bg-[var(--prot-dark-surface-selected)]`}>
                                <ThemeImg src="/images/user-center-sheet/icon_phone.svg" darkSrc="/images/user-center-sheet/icon_phone_dark.svg" width={20} height={20} alt=""/>
                            </span>
                        )}
                        label="전화 문의"
                        detail={PROT_PHONE}
                        href={`tel:${PROT_PHONE}`}
                    />
                )}
                {/* 예비 시안: 고객센터 시트의 이메일 줄은 Figma 에 없어 전화 줄과 같은 모양을 쓴다 */}
                {channels?.email_enabled === 1 && (
                    <SupportRow
                        icon={(
                            <span className={`${iconBoxClassName} bg-[var(--prot-color-surface-brand-subtle)] dark:bg-[var(--prot-dark-surface-selected)]`}>
                                <ThemeImg src="/images/owner-common/icon_mail.svg" darkSrc="/images/owner-common/icon_mail_dark.svg" width={20} height={20} alt=""/>
                            </span>
                        )}
                        label="이메일 문의"
                        detail={PROT_EMAIL}
                        href={`mailto:${PROT_EMAIL}`}
                    />
                )}
                <SupportRow
                    icon={(
                        <span className={`${iconBoxClassName} bg-[var(--prot-color-surface-brand-subtle)] dark:bg-[var(--prot-dark-surface-selected)]`}>
                            <ThemeImg src="/images/owner-common/icon_message.svg" darkSrc="/images/owner-common/icon_message_dark.svg" width={20} height={20} alt=""/>
                        </span>
                    )}
                    label="카카오톡 문의"
                    detail="PROT 채널 1:1 채팅"
                    href={PROT_KAKAO_CHAT_URL}
                    linkProps={{target: '_blank', rel: 'noopener noreferrer'}}
                />
            </div>
        </BottomSheet>
    );
}

export default function SupportMenuButton({isTrainer = false}) {
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const {data: channels} = useQuery({queryKey: ['support-channels', isTrainer], queryFn: () => supportApi.channels(isTrainer).then(response => response.data.data), retry: false});

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-expanded={isSheetOpen} onClick={() => setIsSheetOpen(true)} className={menuRowClassName}>
                <MenuRowContent label="고객센터"/>
            </button>
            <SupportSheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} channels={channels}/>
        </>
    );
}
