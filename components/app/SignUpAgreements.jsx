import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import PolicyOverlay from "@/components/app/PolicyOverlay";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const checkCircleClassName = 'flex flex-none items-center justify-center border';

const checkedCircleClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] dark:bg-[var(--prot-dark-brand-primary)]';

const checkedAllCircleClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-15)] bg-[var(--prot-color-brand-primary)] dark:border-transparent dark:bg-[var(--prot-dark-brand-primary)]';

const uncheckedCircleClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-15)] bg-[var(--prot-color-surface-default)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]';

const viewButtonClassName = 'relative flex-none cursor-pointer before:absolute before:-inset-y-[6px] before:-left-[4px] before:-right-[10px] font-normal whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

function CheckIcon() {
    return <ThemeImg className="flex-none" src="/images/app-sign-up/icon_check.svg" darkSrc="/images/app-sign-up/icon_check_dark.svg" width={10} height={10} alt=""/>;
}

export default function SignUpAgreements({agreements, register, setValue, agrees}) {
    const [openedAgreement, setOpenedAgreement] = useState(null);
    const isAllAgreed = agreements.every(agreement => agrees[agreement.key]);

    const changeAllAgreed = (event) => {
        agreements.forEach(agreement => setValue(`agrees.${agreement.key}`, event.target.checked));
    };

    return (
        <div className="mt-[14px] rounded-[12px] bg-[var(--prot-color-supporting-f7f7f7)] px-[14px] pt-[12px] pb-[30px] dark:bg-[var(--prot-dark-background-secondary)]">
            <label className="relative flex cursor-pointer items-center gap-[10px] before:absolute before:inset-x-0 before:-top-[12px] before:-bottom-[7px]">
                <input type="checkbox" checked={isAllAgreed} onChange={changeAllAgreed} className="sr-only"/>
                <span className={`size-[20px] rounded-[20px] ${checkCircleClassName} ${isAllAgreed ? checkedAllCircleClassName : uncheckedCircleClassName}`}>
                    {isAllAgreed && <CheckIcon/>}
                </span>
                <span className={`min-w-0 font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>전체 동의</span>
            </label>
            <ul>
                {agreements.map(agreement => (
                    <li key={agreement.key} className={`flex items-center gap-[10px] pl-[30px] ${agreement.rowClassName}`}>
                        <label className="relative flex min-w-0 flex-1 cursor-pointer items-center gap-[10px] before:absolute before:inset-x-0 before:-inset-y-[6px]">
                            <input type="checkbox" {...register(`agrees.${agreement.key}`)} className="sr-only"/>
                            <span className={`size-[16px] rounded-[16px] ${checkCircleClassName} ${agrees[agreement.key] ? checkedCircleClassName : uncheckedCircleClassName}`}>
                                {agrees[agreement.key] && <CheckIcon/>}
                            </span>
                            <span className={`flex min-w-0 flex-1 items-start gap-[4px] ${bodySmallClassName}`}>
                                <span className={`flex-none font-bold whitespace-nowrap ${agreement.isRequired ? 'text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]' : 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'}`}>{agreement.tag}</span>
                                <span className="min-w-0 font-normal text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{agreement.label}</span>
                            </span>
                        </label>
                        {agreement.Policy && <button type="button" aria-haspopup="dialog" aria-label={`${agreement.label} 보기`} onClick={() => setOpenedAgreement(agreement)} className={viewButtonClassName}>보기</button>}
                    </li>
                ))}
            </ul>
            {openedAgreement !== null && <PolicyOverlay Policy={openedAgreement.Policy} label={openedAgreement.label} onClose={() => setOpenedAgreement(null)}/>}
        </div>
    );
}
