'use client';

import Skeleton from "@/components/app/Skeleton";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";

// 트레이너앱 헬스장 소식(1:9207) 머리줄의 지금 센터명. 회원앱과 다르게 아이콘 없는 글자이고 Figma 연결이 없다
// 지금 센터는 저장된 내 정보(useAuth('trainer') 의 user)의 center 다 (서버 값과는 TrainerUserSync 가 맞춘다). 근무 중인 센터가 없으면 그리지 않는다
// 센터명은 API 값이라 길면 한 줄로 말줄임한다
export default function TrainerNewsCenterName() {
    const {user: me, isChecked, hasCenter} = useTrainerCenterStatus();

    // 서버 값으로 맞추기 전에는 센터가 바뀌었을 수 있어 센터명 자리(14px, 줄 20px)를 막대로 그린다
    if (!isChecked) {
        return (
            <div aria-busy="true" className="mt-[3px] py-[3px]">
                <Skeleton className="h-[14px] w-[96px] rounded-[4px]"/>
            </div>
        );
    }
    if (!hasCenter) return null;

    return <p className="mt-[3px] truncate font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{me.center.name}</p>;
}
