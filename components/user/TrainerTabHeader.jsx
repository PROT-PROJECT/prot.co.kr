import Link from "next/link";

const titleClassName = 'relative font-extrabold whitespace-nowrap text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)] after:absolute after:inset-x-0 after:-bottom-[4px] after:h-[2px] after:rounded-[2px] after:bg-[var(--prot-color-brand-primary)] dark:after:bg-[var(--prot-dark-brand-primary)]';

const linkClassName = 'relative cursor-pointer font-semibold whitespace-nowrap before:absolute before:inset-x-0 before:-top-[8px] text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-light-text-tertiary)] dark:text-[color:var(--prot-dark-text-secondary)]';

export default function TrainerTabHeader({selectedTab}) {
    if (selectedTab === 'mine') {
        return (
            <header className="flex items-end gap-[10px] px-[20px] pt-[12px]">
                <Link href="/trainers" className={`${linkClassName} before:-bottom-[4px]`}>트레이너</Link>
                <h1 className={titleClassName}>마이 트레이너</h1>
            </header>
        );
    }

    return (
        <header className="flex items-start gap-[21px] px-[20px] pt-[9px]">
            <h1 className={titleClassName}>트레이너</h1>
            <Link href="/trainers/mine" className={`${linkClassName} mt-[3px] before:-bottom-[6px]`}>마이 트레이너</Link>
        </header>
    );
}
