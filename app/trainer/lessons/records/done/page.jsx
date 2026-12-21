import {Suspense} from "react";
import LessonRecordDone from "@/components/trainer/LessonRecordDone";
import {LessonRecordHeader} from "@/components/trainer/LessonRecordParts";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";

export default function Page() {
    return (
        <div>
            <LessonRecordHeader title="기록 완료" fallbackHref={LESSON_RECORDS_PATH}/>
            <Suspense>
                <LessonRecordDone/>
            </Suspense>
        </div>
    );
}
