import Link from "next/link";
import BackButton from "@/components/app/BackButton";
import MenuRowContent from "@/components/app/MenuRowContent";
import {menuRowClassName} from "@/components/app/commonClassNames";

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
