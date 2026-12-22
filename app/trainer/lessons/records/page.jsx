import LessonRecordSelect from "@/components/trainer/LessonRecordSelect";
import {LessonRecordHeader} from "@/components/trainer/LessonRecordParts";

// 트레이너앱 지난 수업 기록 (작성할 수업 선택). Figma 수정본 1005:7633, 다크 1005:7718 390x844 기준. 탭바가 없는 화면이다
// 들어오는 곳: 홈 오늘의 일정 [지난 수업 기록], 회원 상세 오늘의 PT 의 예약 시간이 지났어요 모달 [지난 수업 기록]. 뒤로가기는 기록이 없으면 홈으로 간다
// 목록, 고르기, 아래 작업 줄은 LessonRecordSelect 가 그린다
export default function Page() {
    return (
        <div>
            <LessonRecordHeader title="지난 수업 기록" fallbackHref="/trainer/home"/>
            <LessonRecordSelect/>
        </div>
    );
}
