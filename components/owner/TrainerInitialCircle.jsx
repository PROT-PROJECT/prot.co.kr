import {getNameInitial} from "@/lib/util/utils";

export default function TrainerInitialCircle({name, weightClassName}) {
    return (
        <span aria-hidden="true" className={`flex size-[26px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-13,13px)] bg-[var(--prot-color-text-secondary)] text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${weightClassName}`}>
            {getNameInitial(name)}
        </span>
    );
}
