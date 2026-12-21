import {useState} from "react";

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
