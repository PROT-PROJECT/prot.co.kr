import {Suspense} from "react";
import {LessonRecordHeader} from "@/components/trainer/LessonRecordParts";
import LessonRecordWrite from "@/components/trainer/LessonRecordWrite";
import {LESSON_RECORDS_PATH} from "@/lib/util/constants";

// 트레이너앱 지난 수업 일지 작성. Figma 수정본 1005:7936, 1005:8120 (다크 1005:8028, 1005:8195) 390x844 기준. 탭바가 없는 화면이다
// 작성할 수업 선택에서 고른 수업(?lesson_ids=)을 한 수업씩 쓴다. 뒤로가기는 작성할 수업 선택으로 돌아간다 (수업 사이는 기록을 바꿔서 옮긴다)
// 주소의 고른 수업을 읽어서(useSearchParams) Suspense 로 감싼다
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
