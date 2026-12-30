import {captionClassName, bodySmallClassName, primaryTextClassName, secondaryTextClassName, settingsCardButtonClassName} from "@/components/owner/ownerClassNames";

// Figma 16 의 빈 화면: 제목, 설명, 할 일 버튼
export default function OwnerEmptyState({title, description, actionLabel, onAction, className = ''}) {
    return (
        <div className={`flex flex-col items-center gap-[8px] px-[16px] py-[40px] text-center ${className}`}>
            <p className={`font-bold ${bodySmallClassName} ${primaryTextClassName}`}>{title}</p>
            <p className={`break-keep ${captionClassName} ${secondaryTextClassName}`}>{description}</p>
            {onAction && <button type="button" onClick={onAction} className={`mt-[8px] ${settingsCardButtonClassName}`}>{actionLabel}</button>}
        </div>
    );
}
