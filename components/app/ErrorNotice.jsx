'use client';

import ThemeImg from "@/components/ThemeImg";
import useGoBack from "@/hooks/useGoBack";

// 회원앱, 트레이너앱 오류 안내 화면. Figma 네트워크오류(1:4834), 다시시도(1:4852) 와 다크(31:26279, 31:26297) 390x844 기준
// 두 화면은 아이콘, 문구, [다시 시도] 가 하는 일만 다르다. 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// Figma 는 아이콘과 문구 묶음을 화면 가운데보다 17px 위에, 버튼을 그 아래 37px 에 두었다. 둘을 묶어 가운데에 두고, 위 여백 8px 로 Figma 자리(본문 y 290)에 맞춘다
// [다시 시도] 는 onRetry 가 없으면 이전 화면으로 돌아간다. 돌아간 화면이 다시 받아 온다. 오류 화면을 바로 열어 돌아갈 기록이 없으면 그 앱 홈으로 간다

// icon: {src, darkSrc}, title: 제목, description: 설명, homePath: 돌아갈 기록이 없을 때 갈 홈 (기본은 회원앱 홈, 트레이너앱은 /trainer/home), onRetry: [다시 시도] 동작
export default function ErrorNotice({icon, title, description, homePath = '/home', onRetry}) {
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
            <button type="button" onClick={onRetry ?? goBack} className="mt-[37px] flex h-[52px] w-[250px] flex-none cursor-pointer items-center justify-center rounded-[26px] bg-[var(--prot-color-brand-primary)] px-[8px] font-semibold whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-color-text-inverse)] drop-shadow-[0px_6px_8px_rgba(245,67,54,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none">
                다시 시도
            </button>
        </main>
    );
}
