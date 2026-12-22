import {useState} from "react";

/*
 * 트레이너앱 수업 상세 시트(LessonDetailSheet)를 여닫는 값. 일정 시간표의 수업 칸, 홈 오늘의 일정과 전체 일정의 일정 행이 같이 쓴다
 * 반환값의 open(lesson) 으로 열고, sheetProps 를 시트에 그대로 넘긴다 (<LessonDetailSheet {...sheetProps}/>)
 * 누른 수업은 시트가 닫히며 내려가는 동안에도 내용을 그리게 닫아도 남겨 둔다
 */
export default function useLessonDetailSheet() {
    const [lesson, setLesson] = useState(null);
    const [isOpen, setIsOpen] = useState(false);

    const open = (selectedLesson) => {
        setLesson(selectedLesson);
        setIsOpen(true);
    };

    return {
        open,
        sheetProps: {isOpen, onClose: () => setIsOpen(false), lesson},
    };
}
