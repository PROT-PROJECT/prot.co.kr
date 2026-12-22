'use client';

import Img from "@/components/Img";
import Skeleton from "@/components/app/Skeleton";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";

// 운동추가의 '스트롱핏 강남점 보유 기구' 줄 (PROT / Controls Location notice). 목록이 지금 센터의 보유 기구임을 알리는 안내라 누를 수 없다 (정해야할것 09-A)
// 센터 이름은 저장된 트레이너 내 정보(useAuth('trainer') 의 user)의 지금 센터다 (설계 09 화면별 API 66). 서버 값으로 맞추기 전에는 이름 자리를 막대로, 센터가 없으면 줄을 그리지 않는다
// 테두리가 있어서 안쪽 여백은 Figma 좌표에서 테두리 1px 을 뺀 값이다. 센터 이름은 API 값이라 길면 말줄임한다
const noticeTextClassName = 'min-w-0 font-bold text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function ExerciseCenterNotice() {
    const {user: me, isChecked, hasCenter} = useTrainerCenterStatus();
    const isLoading = !isChecked;
    if (isChecked && !hasCenter) return null;

    return (
        <div aria-busy={isLoading || undefined} className="mt-[10px] flex items-center gap-[6px] rounded-[10px] border border-[var(--prot-color-brand-primary-alpha-20)] bg-[var(--prot-color-surface-canvas)] px-[11.571px] py-[7.571px] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-background-secondary)]">
            <Img className="flex-none" src="/images/trainer-routines/icon_pin.svg" width={13} height={13} alt=""/>
            {isLoading && <Skeleton className="my-[3px] h-[14px] w-[120px] rounded-[4px]"/>}
            {!isLoading && <span className={`truncate ${noticeTextClassName}`}>{me.center.name} 보유 기구</span>}
        </div>
    );
}
