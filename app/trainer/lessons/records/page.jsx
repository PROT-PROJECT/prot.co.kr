import LessonRecordSelect from "@/components/trainer/LessonRecordSelect";
import {LessonRecordHeader} from "@/components/trainer/LessonRecordParts";

export default function Page() {
    return (
        <div>
            <LessonRecordHeader title="지난 수업 기록" fallbackHref="/trainer/home"/>
            <LessonRecordSelect/>
        </div>
    );
}
