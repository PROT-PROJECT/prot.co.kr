'use client';

import Link from "next/link";
import {routineStartButtonClassName} from "@/components/app/RoutineList";
import TrainerRoutineList from "@/components/trainer/TrainerRoutineList";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerUserQuery from "@/hooks/useTrainerUserQuery";

// 트레이너앱 회원 루틴(회원 일지 목록)의 카드 목록. 임시저장한 일지도 나온다 (설계 09 화면별 API 64)
// 선택된 카드의 수정하기는 그 일지 id 를 실어 회원 일지 작성(?routine=)으로 간다
// centerUserId: 주소의 회원(CenterUser) id
export default function TrainerUserRoutines({centerUserId}) {
    const {canLoadCenterData} = useTrainerCenterStatus();
    const {data: trainerUser} = useTrainerUserQuery(centerUserId, canLoadCenterData);
    const memberName = trainerUser?.center_user.name;

    return (
        <TrainerRoutineList
            centerUserId={centerUserId}
            startLabel="수정하기"
            emptyNotice={<>{memberName ? `${memberName} 회원의 ` : ''}루틴이 없어요.<br/>첫 운동 루틴을 만들어 보세요.</>}
            emptyLink={{href: `/trainer/users/${centerUserId}/routines/new`, label: '루틴 만들기', className: 'pt-[240px]'}}
            renderAction={routine => <Link href={`/trainer/users/${centerUserId}/routines/new?routine=${routine.id}`} className={routineStartButtonClassName}>수정하기</Link>}
        />
    );
}
