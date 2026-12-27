import {useId} from "react";

// 요청 사항 제목, 입력 칸과 글자 수. 예약(일정)_회원(1:8162)과 상담신청_회원(1:6850)이 같은 Figma 부품(PROT / Card, Kind=Content 8)을 쓴다

const REQUEST_MAX_LENGTH = 200;

// registration: react-hook-form 의 register('필드 이름') 결과, length: 지금 입력한 글자 수
export default function ScheduleRequestInput({registration, length}) {
    const inputId = useId();

    return (
        <section>
            <label htmlFor={inputId} className="block font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">요청 사항</label>
            <div className="relative mt-[13px] h-[80px] rounded-[var(--prot-shared-cornerradius-16,16px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)]">
                <textarea
                    id={inputId}
                    maxLength={REQUEST_MAX_LENGTH}
                    {...registration}
                    className="block h-[55px] w-full resize-none bg-transparent px-[15px] pt-[15px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] outline-none dark:text-[color:var(--prot-dark-text-secondary)]"
                />
                {/* 글자 수 오른쪽 끝은 밝은 시안에서 카드 오른쪽 36px, 다크 시안에서 20px 안쪽이다 */}
                <span className="absolute top-[58px] right-[35px] font-extrabold whitespace-nowrap text-[11px] leading-[normal] text-[color:var(--prot-color-text-primary)] dark:top-[56.78px] dark:right-[19px] dark:text-[color:var(--prot-dark-text-primary)]">{`${length} / ${REQUEST_MAX_LENGTH}`}</span>
            </div>
            {/* 개발 수정 요청서 16쪽: 입력 예시와 따로 두어 입력을 시작하거나 키보드가 떠도 남는다 */}
            <p className="mt-[8px] font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-color-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">건강정보는 여기에 적지 마세요. 진단명·부상 이력·복용 약 등</p>
        </section>
    );
}
