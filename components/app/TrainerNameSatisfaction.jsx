import Skeleton from "@/components/app/Skeleton";
import {formatNumber} from "@/lib/util/utils";

// 트레이너 프로필 사진 카드 아래 이름과 만족한 회원 수 (PROT / Card / Patterns, Kind=Trainer satisfaction)
// 회원앱 트레이너 프로필(1:7709, 860:22101)과 트레이너앱 내 프로필(1:8497, 978:15086)이 같이 쓴다
// 밝은 시안은 가운데, 다크 시안(860:22147, 860:22150)은 왼쪽 정렬이라 밝은 시안대로 가운데로 맞춘다 (퍼블리싱 결정.md)
// 이름은 API 값이라 길면 줄을 바꾼다. 만족한 회원이 없으면(0명) 만족 줄을 그리지 않는다 (Figma 에 0명 모습이 없다, 정해야할것 회원-14)

// name: 트레이너 이름, satisfiedUserCount: 만족한 회원 수 (06 satisfied_user_count), className: 위 간격
export default function TrainerNameSatisfaction({name, satisfiedUserCount, className}) {
    return (
        <div className={`flex flex-col items-center gap-[3px] text-center wrap-anywhere ${className}`}>
            <h2 className="font-bold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{`${name} 트레이너`}</h2>
            {satisfiedUserCount > 0 && (
                <p className="font-normal text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{`${formatNumber(satisfiedUserCount)}명의 회원님이 만족했어요`}</p>
            )}
        </div>
    );
}

// 받기 전 자리. Figma 예시(김민수 트레이너, 128명의 회원님이 만족했어요) 두 줄 크기의 상자다
export function TrainerNameSatisfactionSkeleton({className}) {
    return (
        <div className={`flex flex-col items-center gap-[3px] ${className}`}>
            <div className="py-[4px]">
                <Skeleton className="h-[24px] w-[150px] rounded-[4px]"/>
            </div>
            <div className="py-[3px]">
                <Skeleton className="h-[12px] w-[140px] rounded-[4px]"/>
            </div>
        </div>
    );
}
