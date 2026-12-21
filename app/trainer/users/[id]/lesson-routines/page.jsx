import BackButton from "@/components/app/BackButton";
import {Suspense} from "react";
import LessonRoutineSelect from "@/components/trainer/LessonRoutineSelect";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";

export default async function Page(props) {
    const params = await props.params;
    return (
        <div className="pb-[64.44px]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[12px]">
                <BackButton fallbackHref={`/trainer/users/${params.id}`} className="mt-[1px]"/>
                <h1 className={`relative left-[1px] font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>수업 루틴 선택</h1>
            </header>

            <div className="px-[17px]">
                <h2 className={`mt-[21px] font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>어떤 루틴으로<br/>시작할까요?</h2>
                <p className="mt-[3px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">사전에 등록한 회원 루틴을 통해 수업을 시작해요</p>
            </div>

            <main className="mt-[20px] px-[20px]">
                <Suspense fallback={null}>
                    <LessonRoutineSelect centerUserId={params.id}/>
                </Suspense>
            </main>
        </div>
    );
}
