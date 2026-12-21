'use client';

import Link from "next/link";
import {routineStartButtonClassName} from "@/components/app/RoutineList";
import TrainerRoutineList from "@/components/trainer/TrainerRoutineList";

export default function TrainerUserRoutines({centerUserId}) {
    return (
        <TrainerRoutineList
            centerUserId={centerUserId}
            startLabel="수정하기"
            emptyNotice="작성한 일지가 없어요"
            renderAction={routine => <Link href={`/trainer/users/${centerUserId}/routines/new?routine=${routine.id}`} className={routineStartButtonClassName}>수정하기</Link>}
        />
    );
}
