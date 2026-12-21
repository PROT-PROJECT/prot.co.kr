import Link from "next/link";
import {cookies} from "next/headers";
import Img from "@/components/Img";
import Splash from "@/components/user/Splash";
import {labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import {AUTH_GUARDS} from "@/lib/util/constants";

export default async function Page() {
    const hasToken = (await cookies()).has(AUTH_GUARDS.api.tokenCookie);

    return (
        <>
            <div className="flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-col px-[24px] pb-[36px]">
                <main className="pt-[192px] pb-[24px]">
                    <Img className="flex-none" src="/images/user-entry/logo.svg" width={78} height={80} alt="PROT" priority/>
                    <h1 className="mt-[32px] font-bold text-[length:var(--prot-display-fontsize)] leading-[var(--prot-display-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
                        나의 운동을<br/>
                        <span className="text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]">PROT</span> 하세요
                    </h1>
                    <p className="mt-[12px] font-medium text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                        헬스장부터 PT 관리까지 한 손에
                    </p>
                </main>

                <div className="mt-auto flex flex-col gap-[10px]">
                    <Link href="/sign-up" className={`h-[52px] w-full ${primaryButtonClassName} ${labelClassName}`}>
                        휴대폰 번호로 시작하기
                    </Link>
                    <p className="pt-[4px] text-center text-[14px] leading-[20px]">
                        <span className="font-normal text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">기존에 가입하셨나요? </span>
                        <Link href="/sign-in" className="relative cursor-pointer font-bold before:absolute before:-inset-x-[4px] before:-top-[7px] before:-bottom-[12px] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]">로그인</Link>
                    </p>
                </div>
            </div>

            {hasToken && <Splash/>}
        </>
    );
}
