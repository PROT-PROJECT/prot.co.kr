// 목록이 비었을 때 목록 자리에 두는 안내 한 줄. 회원앱, 트레이너앱이 같이 쓴다
// 빈 화면 시안이 없는 화면에서 쓴다. 데이터가 없어 안내 한 줄만 보여 주는 자리는 이대로 두어 TODO 주석과 개발 중 표시(TodoMark)를 달지 않는다 (사용자 지시 11-23)
// className 으로 위 여백과 정렬(text-center 등)을 준다
export default function EmptyNotice({className = '', children}) {
    return (
        <p className={`font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)] ${className}`}>
            {children}
        </p>
    );
}
