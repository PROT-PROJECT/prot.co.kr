'use client';

import {borderColorClassName, captionClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import {useState} from "react";
import AdminTwoFactorDialog from "@/components/admin/AdminTwoFactorDialog";
import useAdminMe from "@/hooks/useAdminMe";
import {FormatAdminRole} from "@/enums/types";

export default function AdminTopBar() {
    const {data: admin} = useAdminMe();
    const [isTwoFactorOpen, setIsTwoFactorOpen] = useState(false);

    return (
        <header className={`sticky top-0 z-10 flex h-[64px] flex-none items-center justify-between gap-[16px] border-b-[0.667px] pr-[28px] pl-[28px] min-[1200px]:pr-[48px] ${borderColorClassName} ${surfaceClassName}`}>
            <p className={`text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] font-bold ${primaryTextClassName}`}>본사 운영</p>
            <div className="flex min-w-0 items-center gap-[12px]">
                <span className={`whitespace-nowrap text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>허용된 지점만 표시</span>
                <button type="button" onClick={() => setIsTwoFactorOpen(true)} className={`cursor-pointer whitespace-nowrap font-bold underline ${secondaryTextClassName} ${captionClassName}`}>2단계 인증</button>
                {isTwoFactorOpen && <AdminTwoFactorDialog onClose={() => setIsTwoFactorOpen(false)}/>}
                {admin !== undefined && (
                    <span className={`rounded-[8px] bg-[var(--prot-color-surface-brand-subtle)] px-[10px] py-[5px] font-bold whitespace-nowrap text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-brand-tint)] dark:text-[#ff8075] ${captionClassName}`}>
                        {FormatAdminRole[admin.role]}
                    </span>
                )}
            </div>
        </header>
    );
}
