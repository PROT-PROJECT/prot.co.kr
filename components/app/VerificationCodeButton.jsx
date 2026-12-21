import {boldPrimaryButtonClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelLargeClassName} from "@/components/app/commonClassNames";

export default function VerificationCodeButton({children, disabled}) {
    return (
        <div className={`pointer-events-none px-[24px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName}`}>
            <button type="submit" disabled={disabled} className={`pointer-events-auto h-[52px] w-full ${disabled ? disabledPrimaryButtonClassName : boldPrimaryButtonClassName} ${labelLargeClassName}`}>
                {children}
            </button>
        </div>
    );
}
