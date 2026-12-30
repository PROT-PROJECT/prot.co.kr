// 회원앱 소식의 FAQ 탭. Figma 소식 / FAQ 질문 목록(2164:10415), 답변 펼침(2164:10520), 다크 포함
// 서버에 FAQ 도, 관리자가 등록하는 화면도 없어 문구를 여기 둔다. 등록 화면이 생기면 API 로 바꾼다
// 답변은 Figma 문구다. 메뉴 이름이 앱과 다른 두 곳(회원권 정보, 문의/건의하기)만 앱 이름으로 고쳤다
const faqs = [
    {question: '회원권 만료일과 남은 PT는 어디서 보나요?', answer: '마이에서 회원권 정보를 선택하면 회원권 만료일과 남은 PT 횟수를 확인할 수 있어요.'},
    {question: '센터 휴관일은 어떻게 확인하나요?', answer: '소식의 공지사항 탭에서 휴관일과 공휴일 운영시간 안내를 확인해 주세요.'},
    {question: 'PT 예약을 변경하거나 취소할 수 있나요?', answer: 'PT에서 예약한 수업을 선택해 변경이나 취소를 요청해 주세요. 취소 마감 시간은 센터마다 달라요.'},
    {question: '출석 기록은 어디서 확인하나요?', answer: '홈에서 체크인을 누르면 달력에서 출석한 날짜를 볼 수 있어요.'},
    {question: '시설이 고장 났을 때 어디로 문의하나요?', answer: '마이의 문의/건의하기에서 ‘시설 · 장비’를 선택하고 기구 이름과 위치를 알려 주세요. 익명으로도 접수할 수 있어요.'},
    {question: '이벤트 참여 방법을 알고 싶어요.', answer: '소식의 이벤트 탭에서 참여할 행사를 선택하면 기간과 참여 방법을 확인할 수 있어요.'},
];

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';
const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';
const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

export default function NewsFaq() {
    return (
        <section className="px-[20px] pt-[24px]">
            <h2 className={`font-bold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>자주 묻는 질문</h2>
            <ul className="mt-[16px] flex flex-col gap-[8px]">
                {faqs.map(({question, answer}) => (
                    <li key={question}>
                        <details className="group rounded-[16px] border border-[#ececec] bg-[var(--prot-color-surface-default)] dark:border-[#353535] dark:bg-[var(--prot-dark-surface-elevated)]">
                            <summary className="flex cursor-pointer list-none items-center gap-[10px] px-[16px] py-[18px] [&::-webkit-details-marker]:hidden">
                                <span aria-hidden="true" className="w-[12px] flex-none font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[#c63128] dark:text-[#ff776e]">Q</span>
                                <span className={`min-w-0 flex-1 font-semibold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{question}</span>
                                <svg aria-hidden="true" viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={`flex-none group-open:rotate-180 ${secondaryTextClassName}`}>
                                    <path d="M4 7l5 5 5-5"/>
                                </svg>
                            </summary>
                            <p className={`pr-[24px] pb-[18px] pl-[39px] ${bodySmallClassName} ${secondaryTextClassName}`}>{answer}</p>
                        </details>
                    </li>
                ))}
            </ul>
        </section>
    );
}
