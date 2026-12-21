import ThemeImg from "@/components/ThemeImg";
import {borderColorClassName, labelSmallClassName, primaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";

export default function OwnerSortLabel({children}) {
    return (
        <span className={`flex h-[36px] flex-none items-center justify-center gap-[12px] rounded-[var(--prot-shared-cornerradius-10,10px)] border px-[14.5px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}>
            <ThemeImg className="size-[14px] flex-none" src="/images/owner-common/icon_sort.svg" darkSrc="/images/owner-common/icon_chevron_down_dark.svg" width={14} height={14} alt=""/>
            {children}
        </span>
    );
}
