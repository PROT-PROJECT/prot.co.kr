import LessonRecordDraftProvider from "@/components/trainer/LessonRecordDraftProvider";

// 지난 수업 일지 작성 흐름(수업 일지 작성, 운동 추가, 세트 설정)이 작성 중인 값을 같이 쓰게 감싼다
export default function LessonRecordDraftLayout({children}) {
    return <LessonRecordDraftProvider>{children}</LessonRecordDraftProvider>;
}
