import Img from "@/components/Img";

// 아령 아이콘 상자. Figma PROT / Icon Button (Icon Button 16) 38px. 아령 그림은 다크 시안에서도 같은 그림이다
// 수업일지확인의 운동 카드와 끝난 운동 기록(WorkoutRecord)이 같이 쓴다. 운동마다 그림이 없어 모든 운동에 같은 아이콘을 쓴다 (사용자 결정 11-24)
// className: 놓이는 자리 (위 간격 등)
export default function DumbbellIcon({className = ''}) {
    return (
        <span className={`flex size-[38.001px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-10-595993995666504,10.596px)] bg-[var(--prot-color-surface-brand-subtle)] p-[9.002px] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
            <Img className="flex-none" src="/images/user-pt/icon_dumbbell.svg" width={19.9975} height={19.9975} alt=""/>
        </span>
    );
}
