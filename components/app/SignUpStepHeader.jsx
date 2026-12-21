import BackButton from "@/components/app/BackButton";

export default function SignUpStepHeader({title, fallbackHref}) {
    return (
        <header className="flex h-[22px] items-center justify-between gap-[8px]">
            <BackButton fallbackHref={fallbackHref}/>
            <h1 className="min-w-0 truncate pl-[4px] font-semibold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{title}</h1>
            <span className="size-[22px] flex-none" aria-hidden="true"/>
        </header>
    );
}
