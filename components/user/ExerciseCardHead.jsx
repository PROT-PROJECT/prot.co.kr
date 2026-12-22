import DumbbellIcon from "@/components/user/DumbbellIcon";

// 운동 카드 머리: 아령 아이콘과 그 오른쪽 글자 칸(운동 이름과 그 아래 한 줄). Figma 수업일지확인(1:6274) 운동 카드(Exercise 23) 기준
// 수업일지확인과 끝난 운동 기록(WorkoutRecord)이 같이 쓴다. 글자 칸 안은 쓰는 쪽이 넣는다 (로딩 중에는 회색 상자)

// 운동 카드 안쪽 여백. 아래 여백은 카드 아래 내용(코멘트, 세트 표)마다 달라 쓰는 쪽이 더한다
export const exerciseCardPaddingClassName = 'pt-[11.536px] pr-[15.414px] pl-[15.469px]';

// 운동 이름. API 값이라 길면 한 줄로 말줄임한다
export const exerciseNameClassName = 'truncate font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

export default function ExerciseCardHead({children}) {
    return (
        <div className="flex items-start">
            <DumbbellIcon className="mt-[2.075px]"/>
            <div className="ml-[11.999px] min-w-0 flex-1">{children}</div>
        </div>
    );
}
