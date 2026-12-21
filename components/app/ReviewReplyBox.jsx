import ThemeImg from "@/components/ThemeImg";

export default function ReviewReplyBox({label, reply, className = ''}) {
    return (
        <div className={`flex items-start rounded-[var(--prot-shared-cornerradius-16-568130493164062,16.568px)] bg-[var(--prot-color-surface-canvas)] pt-[9px] pr-[25.554px] pb-[9px] pl-[14px] dark:bg-[var(--prot-dark-background-secondary)] ${className}`}>
            <ThemeImg className="mt-[3px] flex-none" src="/images/app-reviews/icon_reply.svg" darkSrc="/images/app-reviews/icon_reply.svg" width={15.4498} height={15.9942} alt=""/>
            <div className="ml-[10px] min-w-0 flex-1">
                <p className="font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">{label}</p>
                <p className="mt-[12px] font-normal wrap-anywhere whitespace-pre-line select-text text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{reply}</p>
            </div>
        </div>
    );
}
