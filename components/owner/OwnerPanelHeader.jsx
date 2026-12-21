import {borderColorClassName, labelClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";

export function OwnerPanelCloseButton({onClick, className = ''}) {
    return (
        <button
            type="button"
            aria-label="닫기"
            onClick={onClick}
            className={`flex size-[31.997px] flex-none cursor-pointer items-center justify-center rounded-[10.773px] border-[1.197px] font-['Segoe_UI_Symbol',sans-serif] font-normal ${labelClassName} ${secondaryTextClassName} ${borderColorClassName} ${surfaceClassName} ${className}`}
        >
            ✕
        </button>
    );
}

export default function OwnerPanelHeader({onClose, className = '', children}) {
    return (
        <div className={`flex h-[78.562px] flex-none items-start gap-[12px] border-b-[0.684px] pr-[21.99px] ${borderColorClassName} ${surfaceClassName} ${className}`}>
            {children}
            <OwnerPanelCloseButton onClick={onClose} className="mt-[22.995px]"/>
        </div>
    );
}
