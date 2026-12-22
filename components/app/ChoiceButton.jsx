// 고르는 버튼 (PROT / Controls, Kind=Secondary). 시간 선택, 예약 일정의 운동 목적, 상담신청의 방문 목적, 트레이너 가입의 성별이 같이 쓴다
// 하나만 고르는 곳(시간, 방문 목적)은 role="radiogroup" 안에 두고, 여러 개를 고르는 곳(운동 목적)은 role="checkbox" 로 role="group" 안에 둔다
// 고른 버튼(Kind=Primary, State=Selected)은 테두리가 없어서 투명 테두리로 고를 때 크기가 바뀌지 않게 한다
// 방문 목적은 PROT / Button (Secondary, Medium) 이라 버튼 틀과 고르지 않은 모습이 달라 className, otherClassName 으로 바꿔 준다. 고른 모습은 같다
// Figma 수정본은 고르지 않은 버튼(Controls Kind=Secondary, Size=Medium)이 48px, 고른 버튼이 46px 다. 많은 쪽인 고르지 않은 버튼 높이로 맞춘다 (상담신청, 예약 일정, 일정 변경 모두 같다)
const choiceClassName = 'flex h-[48px] min-w-0 cursor-pointer items-center justify-center rounded-[14px] border px-[8px] text-center whitespace-nowrap text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

const selectedChoiceClassName = 'border-transparent bg-[var(--prot-color-brand-primary)] font-semibold text-[color:var(--prot-color-surface-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)]';

const otherChoiceClassName = 'border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]';

// isSelected: 고른 버튼인지, onSelect: 눌렀을 때, children: 버튼 글자
// className: 버튼 틀 (크기, 여백, 글자 크기. 기본은 시간 버튼), otherClassName: 고르지 않은 모습 (테두리, 바탕, 글자색. 기본은 시간 버튼)
// role: radio (하나만 고르는 곳) | checkbox (여러 개를 고르는 곳)
export default function ChoiceButton({isSelected, onSelect, className = choiceClassName, otherClassName = otherChoiceClassName, role = 'radio', children}) {
    return (
        <button type="button" role={role} aria-checked={isSelected} onClick={onSelect} className={`${className} ${isSelected ? selectedChoiceClassName : otherClassName}`}>
            {children}
        </button>
    );
}
