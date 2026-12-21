import ThemeImg from "@/components/ThemeImg";
import {primaryTextClassName} from "@/components/owner/ownerClassNames";

export default function OwnerPanelTitleRow({titleId, title, onBack}) {
    return (
        <div className="flex h-[26px] items-start justify-between gap-[12px]">
            <button type="button" aria-label="뒤로" onClick={onBack} className="mt-[0.488px] block size-[25.023px] flex-none cursor-pointer">
                <ThemeImg className="size-[25.023px]" src="/images/owner-trainers/icon_back.svg" darkSrc="/images/owner-trainers/icon_back_dark.svg" width={25} height={25} alt=""/>
            </button>
            <h2 id={titleId} className={`font-semibold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>{title}</h2>
            <span aria-hidden="true" className="w-[22.748px] flex-none"/>
        </div>
    );
}
