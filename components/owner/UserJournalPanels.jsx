'use client';

import {useEffect, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import LessonJournalPanel from "@/components/owner/LessonJournalPanel";
import TrainerUserDetailPanel from "@/components/owner/TrainerUserDetailPanel";
import TrainerUserRoutinePanel from "@/components/owner/TrainerUserRoutinePanel";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import {showAlert} from "@/lib/util/dialog";

// 회원 상세의 '수업 일지와 코칭 메모 보기'. 트레이너 관리의 담당 회원 상세(코칭 메모, PT 내역)를 지금 PT 이용권의 담당 트레이너로 띄운다
export default function UserJournalPanels({isOpen, onClose, centerUser, onOpenMessage}) {
    const [openedPanel, setOpenedPanel] = useState(null);
    const [lessonId, setLessonId] = useState(null);
    const ptTicket = centerUser?.pt_ticket ?? null;
    // 회원 목록에는 트레이너 id 만 있어 센터 소속 행(CenterTrainer)을 이름으로 찾아 쓴다
    const {data: centerTrainer = null, isSuccess} = useQuery({
        queryKey: ['owner', 'center-trainers', 'by-trainer', ptTicket?.trainer_id],
        queryFn: () => ownerCenterTrainersApi.index({word: ptTicket.trainer.name, per_page: 100}).then(response => response.data.data.find(row => row.trainer_id === ptTicket.trainer_id) ?? null),
        enabled: isOpen && ptTicket !== null,
        // 앞 회원의 트레이너로 먼저 조회하지 않게 한다
        placeholderData: undefined,
    });
    // 근무를 삭제한 트레이너는 목록에 없다
    const isTrainerMissing = isOpen && isSuccess && centerTrainer === null;
    useEffect(() => {
        if (!isTrainerMissing) return;
        showAlert({title: '담당 트레이너 정보를 찾을 수 없어요', description: '이 센터에서 근무를 삭제한 트레이너예요.'});
        onClose();
    }, [isTrainerMissing, onClose]);
    const trainerUser = centerUser === null ? null : {center_user_id: centerUser.id, center_user: centerUser};
    const close = () => {
        setOpenedPanel(null);
        onClose();
    };

    return (
        <>
            <TrainerUserDetailPanel
                isOpen={isOpen && !isTrainerMissing}
                onClose={close}
                centerTrainer={centerTrainer}
                trainerUser={trainerUser}
                onOpenMessage={onOpenMessage}
                onOpenJournal={lesson => {
                    setLessonId(lesson.id);
                    setOpenedPanel('journal');
                }}
                onOpenRoutines={() => setOpenedPanel('routines')}
            />
            <LessonJournalPanel isOpen={isOpen && openedPanel === 'journal'} onClose={() => setOpenedPanel(null)} lessonId={lessonId} dimClassName="bg-transparent"/>
            <TrainerUserRoutinePanel isOpen={isOpen && openedPanel === 'routines'} onClose={() => setOpenedPanel(null)} centerTrainer={centerTrainer} trainerUser={trainerUser}/>
        </>
    );
}
