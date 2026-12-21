import Img from "@/components/Img";

export default function DumbbellIcon({className = ''}) {
    return (
        <span className={`flex size-[38.001px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10-595993995666504,10.596px)] bg-[var(--prot-color-surface-brand-subtle)] p-[9.002px] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
            <Img className="flex-none" src="/images/user-pt/icon_dumbbell.svg" width={19.9975} height={19.9975} alt=""/>
        </span>
    );
}
