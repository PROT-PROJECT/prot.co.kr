export default function HomeWorkoutBadge({label, className}) {
    return (
        <span className={`flex flex-none items-center rounded-[var(--prot-shared-cornerradius-100,100px)] bg-[rgba(0,0,0,0.08)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
            <span className="size-[5px] flex-none rounded-[var(--prot-shared-cornerradius-5,5px)] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-text-secondary)]"/>
            <span className="font-extrabold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]">{label}</span>
        </span>
    );
}
