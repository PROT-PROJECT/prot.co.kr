import DumbbellIcon from "@/components/user/DumbbellIcon";

export const exerciseCardPaddingClassName = 'pt-[11.536px] pr-[15.414px] pl-[15.469px]';

export const exerciseNameClassName = 'truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function ExerciseCardHead({children}) {
    return (
        <div className="flex items-start">
            <DumbbellIcon className="mt-[2.075px]"/>
            <div className="ml-[11.999px] min-w-0 flex-1">{children}</div>
        </div>
    );
}
