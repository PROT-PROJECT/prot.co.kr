import ThemeImg from "@/components/ThemeImg";
import SheetHandle from "@/components/app/SheetHandle";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";
import {titleClassName} from "@/components/trainer/profileClassNames";

export default function ProfileSheetHeader({title, titleId, description, onClose}) {
    return (
        <>
            <SheetHandle onClose={onClose} className="top-[6px]"/>
            <div className="flex items-start justify-between gap-[12px] px-[22px] pt-[34.29px]">
                <h2 id={titleId} className={`font-extrabold ${titleClassName} ${primaryTextClassName}`}>{title}</h2>
                <button type="button" onClick={onClose} aria-label="닫기" className="relative mt-[1.7px] flex size-[21.994px] flex-none cursor-pointer items-center justify-center touch-target">
                    <ThemeImg className="size-[13.013px] max-w-none flex-none" src="/images/trainer-profile/icon_close.svg" darkSrc="/images/trainer-profile/icon_close_dark.svg" width={13} height={13} alt=""/>
                </button>
            </div>
            <p className={`mt-[4.42px] pr-[20.99px] pl-[22px] font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{description}</p>
        </>
    );
}
