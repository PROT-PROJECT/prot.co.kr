import {Suspense} from "react";
import BackButton from "@/components/app/BackButton";
import ExerciseCenterNotice from "@/components/trainer/ExerciseCenterNotice";
import ExerciseFilter from "@/components/trainer/ExerciseFilter";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";

export default function ExerciseAddScreen({fallbackHref, isLibrary = false, children}) {
    return (
        <div className="pb-[calc(107.29px+env(safe-area-inset-bottom))]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start px-[20px] pt-[12px]">
                <BackButton fallbackHref={fallbackHref} className="mt-[1px]"/>
                <h1 className={`font-bold ${headerTitleClassName} ${primaryTextClassName}`}>{isLibrary ? '기구 라이브러리' : '운동추가'}</h1>
            </header>

            <main className="px-[20px]">
                <Suspense fallback={null}>
                    <ExerciseFilter/>
                </Suspense>

                {!isLibrary && <ExerciseCenterNotice/>}

                <Suspense fallback={null}>
                    {children}
                </Suspense>
            </main>
        </div>
    );
}
