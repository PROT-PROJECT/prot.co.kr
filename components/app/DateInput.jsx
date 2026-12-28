/*
 * 날짜, 시각 입력칸. iOS 는 값이 없는 날짜 칸에 아무것도 그리지 않아 누를 곳이 안 보여서, 비어 있으면 안내 문구를 겹쳐 둔다
 * 안드로이드, PC 는 브라우저가 형식 안내를 그리므로 iOS(-webkit-touch-callout 지원)에서만 보인다
 * wrapperClassName: 입력칸을 감싼 자리, hintClassName: 안내 문구 위치 (right-0, left-0), 나머지는 input 속성
 */
export default function DateInput({value, hint, wrapperClassName = '', hintClassName, ...props}) {
    return (
        <span className={`relative ${wrapperClassName}`}>
            <input value={value} {...props}/>
            {value === '' && <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 hidden items-center font-normal whitespace-nowrap text-[color:var(--prot-light-text-tertiary)] supports-[-webkit-touch-callout:none]:flex dark:text-[color:var(--prot-dark-text-secondary)] ${hintClassName}`}>{hint}</span>}
        </span>
    );
}
