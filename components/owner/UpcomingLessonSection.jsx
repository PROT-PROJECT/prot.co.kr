'use client';

import {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import ConfirmModal from "@/components/app/ConfirmModal";
import {bodySmallClassName, modalInputClassName, primaryTextClassName, settingsCardButtonClassName} from "@/components/owner/ownerClassNames";
import {CenterTrainerStatus} from "@/enums/statuses";
import ownerCenterTrainersApi from "@/lib/api/owner/ownerCenterTrainersApi";
import ownerLessonsApi from "@/lib/api/owner/ownerLessonsApi";
import {formatDateTime} from "@/lib/util/utils";

const trainerListParams = {status: CenterTrainerStatus.ACTIVE, per_page: 100};

// 회원의 예정 수업과 대체 트레이너 지정. 수업료는 수업을 맡은 트레이너에게 정산된다. 시안이 없는 예비 시안이다
export default function UpcomingLessonSection({lessons, titleClassName, cardClassName}) {
    const queryClient = useQueryClient();
    const [changing, setChanging] = useState(null);
    const [trainerId, setTrainerId] = useState('');
    const {data: centerTrainers} = useQuery({
        queryKey: ['owner', 'center-trainers', 'options', trainerListParams],
        queryFn: () => ownerCenterTrainersApi.index(trainerListParams).then(response => response.data.data),
        enabled: changing !== null,
    });
    const changeMutation = useMutation({
        mutationFn: () => ownerLessonsApi.changeTrainer(changing.id, {trainer_id: Number(trainerId)}),
        onSuccess: () => setChanging(null),
        onSettled: () => queryClient.invalidateQueries({queryKey: ['owner']}),
    });
    const options = (centerTrainers ?? []).filter(centerTrainer => centerTrainer.trainer.deleted_at === null && centerTrainer.trainer_id !== changing?.trainer_id);

    return (
        <section className="mt-[37.155px]">
            <h3 className={`pl-[11.374px] ${titleClassName}`}>예정 수업</h3>
            <ul className="mt-[9.535px] flex flex-col gap-[9.099px]">
                {lessons.map(lesson => (
                    <li key={lesson.id} className={`flex items-center justify-between gap-[12px] p-[15.545px] ${cardClassName}`}>
                        <span className={`min-w-0 wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{`${formatDateTime(lesson.scheduled_started_at, '.')} · ${lesson.trainer_name} 트레이너`}</span>
                        <button type="button" onClick={() => {
                            setTrainerId('');
                            setChanging(lesson);
                        }} className={`flex-none ${settingsCardButtonClassName}`}>트레이너 바꾸기</button>
                    </li>
                ))}
            </ul>
            <ConfirmModal
                isOpen={changing !== null}
                onClose={() => setChanging(null)}
                title="이 수업을 맡을 트레이너"
                description="회원과 두 트레이너에게 알림이 가고, 수업료는 새로 맡는 트레이너에게 정산돼요. 이용권의 담당 트레이너는 바뀌지 않아요."
                cancelLabel="닫기"
                onCancel={() => setChanging(null)}
                confirmLabel="바꾸기"
                isConfirmDisabled={trainerId === '' || changeMutation.isPending}
                onConfirm={() => changeMutation.mutate()}
            >
                <select aria-label="트레이너" value={trainerId} onChange={event => setTrainerId(event.target.value)} className={`w-full px-[8px] ${modalInputClassName}`}>
                    <option value="">트레이너를 선택해 주세요</option>
                    {options.map(centerTrainer => <option key={centerTrainer.id} value={centerTrainer.trainer_id}>{centerTrainer.trainer.name}</option>)}
                </select>
            </ConfirmModal>
        </section>
    );
}
