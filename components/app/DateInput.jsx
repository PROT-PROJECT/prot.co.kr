/*
 * 날짜, 시각 입력칸. iOS, 안드로이드 웹뷰는 값이 없는 날짜 칸에 아무것도 그리지 않아 누를 곳이 안 보여서, 비어 있으면 안내 문구를 겹쳐 둔다
 * PC 는 브라우저가 형식 안내를 그리므로 터치 기기(pointer: coarse)에서만 보인다
 * 안드로이드는 칸 오른쪽 끝에 화살표를 그리므로 오른쪽 안내는 그만큼 띄운다 (iOS 는 화살표가 없다)
 * wrapperClassName: 입력칸을 감싼 자리, hintClassName: 안내 문구 위치 (right-0, left-0), 나머지는 input 속성
 */
export default function DateInput({value, hint, wrapperClassName = '', hintClassName, ...props}) {
    return (
        <span className={`relative ${wrapperClassName}`}>
            <input value={value} {...props}/>
            {value === '' && <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 mr-[24px] hidden items-center supports-[-webkit-touch-callout:none]:mr-0 font-normal whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] pointer-coarse:flex dark:text-[color:var(--prot-dark-text-secondary)] ${hintClassName}`}>{hint}</span>}
        </span>
    );
}
