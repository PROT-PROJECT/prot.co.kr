import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import MenuRowContent from "@/components/app/MenuRowContent";
import {menuRowClassName} from "@/components/app/commonClassNames";

// 약관 및 정책 목록 화면 (회원앱 /policy, 트레이너앱 /trainer/policy). 마이의 약관 및 정책 행에서 들어온다
// Figma 에 없어 알림 설정(1:5308)의 머리줄과 마이(1:5194)의 메뉴 행으로 그린다
// fallbackHref: 돌아갈 기록이 없을 때 뒤로가기가 가는 마이 주소, policies: [{label, href}]
export default function PolicyMenuScreen({fallbackHref, policies}) {
    return (
        <div className="pb-[24px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[19px] pt-[12.13px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[2.87px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">약관 및 정책</h1>
            </header>

            <main className="mt-[20px] flex flex-col gap-[8px] px-[20px]">
                {policies.map(policy => (
                    <Link key={policy.href} href={policy.href} className={menuRowClassName}>
                        <MenuRowContent label={policy.label}/>
                    </Link>
                ))}
            </main>
        </div>
    );
}
