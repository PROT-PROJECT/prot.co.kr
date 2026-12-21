import BackButton from "@/components/app/BackButton";
import LessonSatisfactionResponse from "@/components/user/LessonSatisfaction";

export default async function Page(props) {
    const params = await props.params;
    return (
        <>
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[18.96px] pt-[10px]">
                <BackButton fallbackHref="/messages" className="mt-[3px]"/>
                <h1 className="font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">수업 만족도</h1>
            </header>

            <LessonSatisfactionResponse lessonId={params.id}/>
        </>
    );
}
