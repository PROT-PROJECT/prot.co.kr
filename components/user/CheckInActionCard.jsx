import {labelClassName, primaryButtonClassName} from "@/components/app/commonClassNames";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export const checkInActionButtonClassName = `mt-[12px] h-[48px] w-full disabled:cursor-default disabled:opacity-60 ${labelClassName} ${primaryButtonClassName}`;

export default function CheckInActionCard({title, description, children}) {
    return (
        <section className="mt-[24px] mr-[19.7px] ml-[20.3px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] p-[16px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            <h2 className={`font-bold ${bodySmallClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`}>{title}</h2>
            <p className={`mt-[2px] font-normal break-keep ${bodySmallClassName} text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]`}>{description}</p>
            {children}
        </section>
    );
}
