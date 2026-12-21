import Link from "next/link";
import AuthLogo from "@/components/owner/AuthLogo";
import {OWNER_PRIVACY_PATH, OWNER_TERMS_PATH} from "@/lib/util/constants";

export default function AuthShell({hero, heroClassName = '', formAreaClassName = '', formClassName = '', children}) {
    return (
        <div className="grid min-h-screen grid-cols-2 bg-[var(--prot-color-supporting-f5f4f4)] dark:bg-[var(--prot-dark-background-main)]">
            <div className="flex min-h-screen min-w-0 flex-col gap-[24px] pb-[53.34px]">
                <AuthLogo className="pt-[55.43px] pl-[57px]"/>
                <div className={`my-auto pr-[24px] pl-[56px] ${heroClassName}`}>
                    {hero}
                </div>
                <div className="flex flex-none flex-wrap gap-x-[16px] gap-y-[4px] pr-[24px] pl-[56px] text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-normal text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                    <p>© 2026 PROT Inc.</p>
                    <Link href={OWNER_TERMS_PATH} target="_blank">서비스 이용약관</Link>
                    <Link href={OWNER_PRIVACY_PATH} target="_blank" className="font-bold">개인정보처리방침</Link>
                </div>
            </div>

            <div className={`flex min-h-screen min-w-0 flex-col pr-[24px] ${formAreaClassName}`}>
                <div className={`my-auto w-full ${formClassName}`}>
                    {children}
                </div>
            </div>
        </div>
    );
}
