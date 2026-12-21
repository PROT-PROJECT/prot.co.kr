'use client';

import {usePathname} from "next/navigation";
import AdminNavIcon from "@/components/admin/AdminNavIcon";
import {adminToolButtonClassName} from "@/components/admin/adminClassNames";
import {borderColorClassName, labelSmallClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";
import useAdminMe from "@/hooks/useAdminMe";
import useAuth from "@/hooks/useAuth";
import {FormatAdminRole} from "@/enums/types";
import {ADMIN_MENU_GROUPS} from "@/lib/util/constants";
import {getNameInitial, isPathUnder} from "@/lib/util/utils";

const findCurrentMenuLabel = (pathname) => ADMIN_MENU_GROUPS.flatMap(group => group.items).find(item => isPathUnder(pathname, item.href))?.label ?? '';

export default function AdminTopBar() {
    const pathname = usePathname();
    const {logout} = useAuth('admin');
    const {data: admin} = useAdminMe();

    return (
        <header className={`sticky top-0 z-10 flex h-[64px] flex-none items-center justify-between gap-[16px] border-b-[0.667px] pr-[26.81px] pl-[28px] ${borderColorClassName} ${surfaceClassName}`}>
            <h1 className={`min-w-0 truncate text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] font-extrabold ${primaryTextClassName}`}>
                {findCurrentMenuLabel(pathname)}
            </h1>
            <div className="flex min-w-0 flex-none items-center gap-[8px]">
                {admin !== undefined && (
                    <span className={`flex h-[38px] max-w-[320px] min-w-0 items-center gap-[8px] rounded-[100px] border pr-[12px] pl-[6px] font-semibold ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}>
                        <span aria-hidden="true" className="flex size-[26px] flex-none items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary-alpha-10)] text-[12px] leading-[18px] font-extrabold text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-brand-primary)]">
                            {getNameInitial(admin.name)}
                        </span>
                        <span className="min-w-0 truncate">{admin.name}</span>
                        <span className={`-ml-[4px] flex-none whitespace-nowrap ${secondaryTextClassName}`}>({FormatAdminRole[admin.role]})</span>
                    </span>
                )}
                <button
                    type="button"
                    onClick={() => logout()}
                    className={`h-[38px] ${adminToolButtonClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}
                >
                    <AdminNavIcon name="logout" className="size-[16px]"/>
                    로그아웃
                </button>
            </div>
        </header>
    );
}
