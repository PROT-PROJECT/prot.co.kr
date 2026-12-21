'use client';

import ThemeImg from "@/components/ThemeImg";
import useGoBack from "@/hooks/useGoBack";

export default function ErrorNotice({icon, title, description, homePath = '/home'}) {
    const goBack = useGoBack(homePath);

    return (
        <main className="flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-col items-center justify-center px-[14px] pt-[8px]">
            <ThemeImg className="flex-none" src={icon.src} darkSrc={icon.darkSrc} width={60} height={60} alt=""/>
            <h1 className="mt-[12px] w-full text-center font-bold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-supporting-333333)] dark:text-[color:var(--prot-dark-text-primary)]">
                {title}
            </h1>
            <p className="mt-[8px] w-full text-center font-normal text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                {description}
            </p>
            <button type="button" onClick={goBack} className="mt-[37px] flex h-[52px] w-[250px] flex-none cursor-pointer items-center justify-center rounded-[26px] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none">
                이전 화면으로
            </button>
        </main>
    );
}
