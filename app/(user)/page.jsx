import Link from "next/link";
import {cookies} from "next/headers";
import Img from "@/components/Img";
import SocialLoginButtons from "@/components/user/SocialLoginButtons";
import Splash from "@/components/user/Splash";
import {labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";
import {AUTH_GUARDS} from "@/lib/util/constants";

// 회원앱 첫 화면이자 온보딩. Figma 온보딩(1:3691), 다크(31:21626) 390x844 기준. Figma 회원앱 흐름의 시작점이다
// 저장된 회원 토큰이 있으면 스플래쉬(Splash)를 덮어 내 정보로 홈이나 센터 선택으로 보낸다. 토큰이 없으면 스플래쉬 없이 온보딩을 바로 보여 준다
//   토큰은 서버에서 쿠키로 본다. 브라우저에서 확인하면 토큰이 없는 사람에게도 하이드레이션 전까지 스플래쉬가 그려진다
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다
// Figma 본문 컨테이너가 x -4 에 놓여 문구와 버튼은 화면 왼쪽 20px, 로고는 24.19px 에 있다. 다른 화면처럼 양옆 24px 로 맞춘다
// 로고와 문구는 위에서 정한 자리에, 시작하기 버튼과 로그인 안내는 화면 아래 36px 에 붙인다
// 로그인 글자는 Figma 에 연결이 없지만, 로그인(1:4790)으로 들어오는 연결이 어디에도 없어 이 글자로 /sign-in 에 간다 (퍼블리싱 결정.md)
export default async function Page() {
    const hasToken = (await cookies()).has(AUTH_GUARDS.api.tokenCookie);

    return (
        <>
            <div className="flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-col px-[24px] pb-[36px]">
                {/* 화면이 낮아도 문구와 버튼이 붙지 않게 아래 24px 을 둔다 (Figma 에 없는 최소 간격) */}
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
                    <SocialLoginButtons/>
                    {/* 누르면 회원가입(1:3717, /sign-up)으로 간다 */}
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
