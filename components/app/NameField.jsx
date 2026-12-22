import Img from "@/components/Img";
import {clearButtonClassName, fieldClearTouchClassName, fieldLabelClassName, inputBoxClassName, inputClassName} from "@/components/app/inputClassNames";

// 라벨과 PROT / Input / Core (Kind=Name) 입력칸. 회원가입 성함(1:3717)과 닉네임작성(1:4195)이 같은 Figma 부품이라 같이 쓰고, 트레이너 가입 성함도 같은 부품을 쓴다
// registration: react-hook-form 의 register(이름) 반환값, maxLength: 서버가 받는 최대 글자 수, onClear: 지우기 버튼을 눌렀을 때, className: 바깥 여백
// isLabelHidden: 라벨을 화면에 그리지 않는다 (닉네임 수정 모달처럼 제목이 라벨을 대신하는 곳). 스크린 리더는 라벨을 읽는다
export default function NameField({id, label, autoComplete, maxLength, registration, onClear, isLabelHidden = false, className = ''}) {
    return (
        <div className={className}>
            <label htmlFor={id} className={isLabelHidden ? 'sr-only' : fieldLabelClassName}>{label}</label>
            <div className={`${isLabelHidden ? '' : 'mt-[8.01px]'} h-[56px] gap-[var(--prot-input-itemspacing-10,10px)] pr-[var(--prot-input-paddingright-16,16px)] pl-[var(--prot-input-paddingleft-16,16px)] ${inputBoxClassName}`}>
                <input id={id} type="text" autoComplete={autoComplete} maxLength={maxLength} {...registration} className={inputClassName}/>
                {/* 지우기 아이콘은 다크 시안에서도 같은 그림이라 다크 파일이 없다 */}
                <button type="button" aria-label={`${label} 지우기`} onClick={onClear} className={`${clearButtonClassName} ${fieldClearTouchClassName} dark:bg-[var(--prot-dark-border-default)]`}>
                    <Img className="flex-none" src="/images/app-common/icon_clear.svg" width={10} height={10} alt=""/>
                </button>
            </div>
        </div>
    );
}
