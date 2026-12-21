import {borderColorClassName, captionClassName, dialogTitleClassName, labelClassName, labelSmallClassName, primaryTextClassName, secondaryTextClassName, surfaceClassName} from "@/components/owner/ownerClassNames";

export const formFieldLabelClassName = `block font-bold ${captionClassName} ${secondaryTextClassName}`;

export function OwnerFormModalHeader({titleId, title, onClose}) {
    return (
        <div className={`flex h-[68.97px] items-start gap-[12px] border-b-[0.571px] pr-[20.04px] pl-[20.81px] ${borderColorClassName}`}>
            <h2 id={titleId} className={`mt-[19.33px] min-w-0 flex-1 truncate ${dialogTitleClassName}`}>{title}</h2>
            <button
                type="button"
                aria-label="닫기"
                onClick={onClose}
                className={`mt-[20.88px] flex size-[26.73px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-9,9px)] border font-['Segoe_UI_Symbol',sans-serif] font-normal ${labelClassName} ${secondaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}
            >
                ✕
            </button>
        </div>
    );
}

export function OwnerFormSectionTitle({className, children}) {
    return (
        <h3 className={`flex items-center font-extrabold ${captionClassName} ${primaryTextClassName} ${className}`}>
            <span className="h-[10.86px] w-[3.34px] flex-none rounded-[var(--prot-shared-cornerradius-2,2px)] bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]"/>
            {children}
        </h3>
    );
}

export function OwnerFormCancelButton({onClick}) {
    return (
        <button type="button" onClick={onClick} className={`flex h-[33.41px] flex-none cursor-pointer items-center justify-center rounded-[var(--prot-shared-cornerradius-10,10px)] border px-[10.055px] font-semibold whitespace-nowrap ${labelSmallClassName} ${primaryTextClassName} ${borderColorClassName} ${surfaceClassName}`}>
            취소
        </button>
    );
}
