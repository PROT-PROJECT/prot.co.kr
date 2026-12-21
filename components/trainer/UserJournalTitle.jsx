'use client';

import Skeleton from "@/components/app/Skeleton";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useTrainerUserQuery from "@/hooks/useTrainerUserQuery";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";

export default function UserJournalTitle({centerUserId}) {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: trainerUser, isError} = useTrainerUserQuery(centerUserId, canLoadCenterData);
    const isNameLoading = trainerUser === undefined && !isError && (!isChecked || hasCenter);

    return (
        <h1 className={`relative left-[1px] flex min-w-0 items-center font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>
            {isNameLoading && <Skeleton className="my-[4px] mr-[4px] h-[16px] w-[48px] rounded-[4px]"/>}
            {trainerUser !== undefined && <span className="min-w-0 truncate">{trainerUser.center_user.name}님&nbsp;</span>}
            <span className="flex-none">일지</span>
        </h1>
    );
}
