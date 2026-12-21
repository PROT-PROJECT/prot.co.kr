import Img from "@/components/Img";
import {clearButtonClassName, fieldClearTouchClassName, fieldLabelClassName, inputBoxClassName, inputClassName} from "@/components/app/inputClassNames";

export default function NameField({id, label, autoComplete, maxLength, registration, onClear, isLabelHidden = false, className = ''}) {
    return (
        <div className={className}>
            <label htmlFor={id} className={isLabelHidden ? 'sr-only' : fieldLabelClassName}>{label}</label>
            <div className={`${isLabelHidden ? '' : 'mt-[8.01px]'} h-[56px] gap-[var(--prot-input-itemspacing-10,10px)] pr-[var(--prot-input-paddingright-16,16px)] pl-[var(--prot-input-paddingleft-16,16px)] ${inputBoxClassName}`}>
                <input id={id} type="text" autoComplete={autoComplete} maxLength={maxLength} {...registration} className={inputClassName}/>
                <button type="button" aria-label={`${label} 지우기`} onClick={onClear} className={`${clearButtonClassName} ${fieldClearTouchClassName} dark:bg-[var(--prot-dark-border-default)]`}>
                    <Img className="flex-none" src="/images/app-common/icon_clear.svg" width={10} height={10} alt=""/>
                </button>
            </div>
        </div>
    );
}
