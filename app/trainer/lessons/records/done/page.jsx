import {Suspense} from "react";
import LessonRecordDone from "@/components/trainer/LessonRecordDone";
import {LessonRecordHeader} from "@/components/trainer/LessonRecordParts";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";

// 트레이너앱 지난 수업 일지 기록 완료. Figma 수정본 1005:8380, 다크 1005:8452 390x844 기준. 탭바가 없는 화면이다
// 수업 일지 작성에서 저장한 수업(?lesson_ids=)을 보여 주고 회원에게 보낼 일지를 연다. 뒤로가기는 작성할 수업 선택으로 돌아간다
// 주소의 저장한 수업을 읽어서(useSearchParams) Suspense 로 감싼다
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
