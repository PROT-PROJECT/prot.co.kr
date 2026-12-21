import BackButton from "@/components/app/BackButton";
import LessonJournalDetail from "@/components/user/LessonJournalDetail";

export default async function Page(props) {
    const params = await props.params;
    return (
        <div className="pb-[10px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[18.96px] pt-[12.15px]">
                <BackButton fallbackHref="/pt" className="mt-[2.85px]"/>
                <h1 className="relative left-[0.12px] font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">수업일지</h1>
            </header>

            <LessonJournalDetail lessonId={params.id}/>
        </div>
    );
}
