import ThemeImg from "@/components/ThemeImg";
import ContactInput from "@/components/ContactInput";
import {clearButtonClassName, fieldClearTouchClassName, fieldLabelClassName, inputBoxClassName, inputClassName} from "@/components/app/inputClassNames";

// 휴대폰 번호 라벨과 PROT / Input / Patterns 입력칸(+82, 번호, 지우기). 로그인(1:4790)과 회원가입(1:3717)이 같이 쓰고, 트레이너앱 로그인과 가입도 같은 부품을 쓴다
// 로그인 칸(Kind=Input 1)은 컴포넌트 세트에 Focus 상태만 있어서 누르기 전 모습은 회원가입 칸(Kind=Input 2)과 같게 둔다
// 연락처는 ContactInput 이라 하이픈이 붙어 보이고 값은 숫자만 들어간다
// 자기 번호를 넣는 칸이라 휴대폰이 저장된 내 번호를 추천하게 autoComplete 를 tel-national(010 으로 시작하는 국내 번호)로 준다. 앞의 +82 는 보여주기만 하는 글자라 국가 번호 없이 받고, 10... 으로 넣거나 +82 가 붙어 들어오면 010... 으로 바꾼다 (isMobile)
// control, name: react-hook-form 값, onClear: 지우기 버튼을 눌렀을 때, className: 바깥 여백
const labelSmallClassName = 'text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)]';

export default function ContactField({id, control, name, onClear, className = ''}) {
    return (
        <div className={className}>
            <label htmlFor={id} className={fieldLabelClassName}>휴대폰 번호</label>
            <div className={`mt-[8.01px] gap-[10px] px-[16px] py-[14px] ${inputBoxClassName}`}>
                {/* +82 (PROT / Badge Kind=Tint, Size=Small). Figma 수정본은 글자가 Label small SemiBold(12px), 크기 40x28 다. 다크 시안만 예전 값(14px ExtraBold)이라 밝은 시안을 따른다 */}
                <span className={`flex h-[28px] w-[40px] flex-none items-center justify-center rounded-[8px] bg-[var(--prot-color-brand-primary-alpha-4)] px-[8px] font-semibold whitespace-nowrap ${labelSmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]`}>+82</span>
                <ContactInput control={control} name={name} id={id} autoComplete="tel-national" isMobile labelClassName="flex min-w-0 flex-1" className={inputClassName}/>
                <button type="button" aria-label="휴대폰 번호 지우기" onClick={onClear} className={`${clearButtonClassName} ${fieldClearTouchClassName} dark:bg-[var(--prot-dark-background-secondary)]`}>
                    <ThemeImg className="flex-none" src="/images/app-common/icon_clear.svg" darkSrc="/images/app-common/icon_clear_dark.svg" width={10} height={10} alt=""/>
                </button>
            </div>
        </div>
    );
}
