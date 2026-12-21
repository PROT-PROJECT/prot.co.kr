import BackButton from "@/components/app/BackButton";
import PtFabMenu from "@/components/user/PtFabMenu";
import MyPtLessons from "@/components/user/MyPtLessons";

export default function Page() {
    return (
        <div className="pb-[80px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[18.96px] pt-[10px]">
                <BackButton fallbackHref="/home" className="mt-[5px]"/>
                <h1 className="relative left-[0.26px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PT</h1>
            </header>

            <MyPtLessons/>

            <PtFabMenu/>
        </div>
    );
}
