import {Suspense} from "react";
import {LessonRecordHeader} from "@/components/trainer/LessonRecordParts";
import LessonRecordWrite from "@/components/trainer/LessonRecordWrite";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";

export default function Page() {
    return (
        <div>
            <LessonRecordHeader title="수업 일지 작성" fallbackHref={LESSON_RECORDS_PATH}/>
            <Suspense>
                <LessonRecordWrite/>
            </Suspense>
        </div>
    );
}
