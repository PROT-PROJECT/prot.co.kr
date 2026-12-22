// 홈 운동 카드 왼쪽 위 뱃지 (흰 점과 글자). 홈_회원(1:5768) 카드의 '운동 전', '운동 완료' 가 쓴다
// 수정본 운동 타이머 카드(1:6616)의 '운동 중' 뱃지는 바탕(검정 22%)과 다크 모습(브랜드색 카드 위 같은 모습)이 달라 WorkoutTimerCard 가 따로 그린다
// 크기와 자리(높이, 안쪽 여백, 점과 글자 사이)는 쓰는 쪽이 className 으로 정한다
// label: 뱃지 글자. 받기 전처럼 숨길 때도 글자 줄 높이를 두려고 빈 칸(' ')을 넘긴다
export default function HomeWorkoutBadge({label, className}) {
    return (
        <span className={`flex flex-none items-center rounded-[var(--prot-shared-cornerradius-100,100px)] bg-[rgba(0,0,0,0.08)] dark:bg-[var(--prot-dark-surface-elevated)] ${className}`}>
            <span className="size-[5px] flex-none rounded-[var(--prot-shared-cornerradius-5,5px)] bg-[var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-text-secondary)]"/>
            <span className="font-extrabold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]">{label}</span>
        </span>
    );
}
