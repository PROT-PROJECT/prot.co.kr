'use client';

import Skeleton from "@/components/app/Skeleton";
import {headerTitleClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useTrainerUserQuery from "@/hooks/useTrainerUserQuery";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";

// 회원 루틴 제목 '이지훈님 일지'. 회원 이름은 회원 상세 API 값이다 (설계 09 화면별 API 64, useTrainerUserQuery)
// 받는 동안(내 정보를 서버 값으로 맞추기 전 포함)은 이름(16px 글자, 24px 줄) 자리를 막대로 그리고, 받지 못하면(센터 없음, 담당 회원 아님) '일지' 만 쓴다
// 회원 이름은 API 값이라 길면 말줄임한다. 제목은 Figma 에서 화면 가운데보다 1px 오른쪽에 있다 (오른쪽 투명 아이콘 20px 과 뒤로가기 22px 사이 가운데)
// centerUserId: 주소의 회원(CenterUser) id
export default function UserJournalTitle({centerUserId}) {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: trainerUser, isError} = useTrainerUserQuery(centerUserId, canLoadCenterData);
    const isNameLoading = trainerUser === undefined && !isError && (!isChecked || hasCenter);

    return (
        <h1 className={`relative left-[1px] flex min-w-0 items-center font-semibold ${headerTitleClassName} ${primaryTextClassName}`}>
            {isNameLoading && <Skeleton className="my-[4px] mr-[4px] h-[16px] w-[48px] rounded-[4px]"/>}
            {trainerUser !== undefined && <span className="min-w-0 truncate">{trainerUser.center_user.name}님&nbsp;</span>}
            <span className="flex-none">루틴</span>
        </h1>
    );
}
