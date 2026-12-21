import Img from "@/components/Img";

export default function AuthLogo({className = ''}) {
    return (
        <div className={`flex flex-none items-start ${className}`}>
            <Img className="h-[36.923px] w-[36px] flex-none" src="/images/owner-nav/logo.svg" width={36} height={37} alt="PROT"/>
            <p className="mt-[5.57px] ml-[8px] flex gap-[4px] text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] whitespace-nowrap">
                <span className="font-extrabold text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PROT</span>
                <span className="font-semibold text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">Admin</span>
            </p>
        </div>
    );
}
