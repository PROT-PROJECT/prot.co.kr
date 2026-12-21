import ThemeImg from "@/components/ThemeImg";
import ContactInput from "@/components/ContactInput";
import {clearButtonClassName, fieldClearTouchClassName, fieldLabelClassName, inputBoxClassName, inputClassName} from "@/components/app/inputClassNames";

const labelSmallClassName = 'text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

export default function ContactField({id, control, name, onClear, className = ''}) {
    return (
        <div className={className}>
            <label htmlFor={id} className={fieldLabelClassName}>휴대폰 번호</label>
            <div className={`mt-[8.01px] gap-[10px] px-[16px] py-[14px] ${inputBoxClassName}`}>
                <span className={`flex h-[28px] w-[40px] flex-none items-center justify-center rounded-[8px] bg-[var(--prot-color-brand-primary-alpha-4)] px-[8px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`}>+82</span>
                <ContactInput control={control} name={name} id={id} autoComplete="tel-national" labelClassName="flex min-w-0 flex-1" className={inputClassName}/>
                <button type="button" aria-label="휴대폰 번호 지우기" onClick={onClear} className={`${clearButtonClassName} ${fieldClearTouchClassName} dark:bg-[var(--prot-dark-background-secondary)]`}>
                    <ThemeImg className="flex-none" src="/images/app-common/icon_clear.svg" darkSrc="/images/app-common/icon_clear_dark.svg" width={10} height={10} alt=""/>
                </button>
            </div>
        </div>
    );
}
