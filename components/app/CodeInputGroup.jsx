'use client';

import {useId} from "react";

// 헬스장 코드 입력칸(5칸). Figma 트레이너 등록_회원(1:4343, 다크 31:22614)과 트레이너앱 헬스장 추가 · 코드 입력(1:8987, 다크 31:31562)의 같은 코드 묶음(Margin)
// 칸 값은 쓰는 쪽의 react-hook-form(form, defaultValues 는 codeDefaultValues)에 담긴다. 아래 버튼 줄은 화면마다 달라서 쓰는 쪽이 그린다
// 칸은 비어 있는 상태로 시작한다. Figma 에 그려진 K 는 입력 예시라 초기값으로 넣지 않는다
// Figma 는 마지막 칸만 Focus 테두리(brand primary 40%)로 그렸다. 지금 입력 중인 칸에 그 테두리를 둔다
// 한 칸에 한 글자를 넣으면 다음 칸으로 넘어간다. 지우기는 글자가 있는 칸이면 그 글자를 지우고, 빈 칸이면 앞 칸 글자를 지우며 앞 칸으로 넘어간다
// 칸을 누르면 그 칸 글자를 골라 둬서, 한 글자짜리 칸(maxLength 1)에 새 글자를 넣으면 바뀐다
// 코드를 붙여넣으면 칸이 한 글자짜리라 첫 글자만 들어가서, 붙여넣은 칸부터 한 칸에 한 글자씩 나눠 넣는다
// 글자를 넣거나 붙여넣어 다섯 칸이 다 차면 onComplete 로 코드를 알린다. 쓰는 쪽이 아래 버튼을 누르지 않아도 등록하게 한다 (사용자 지시 12-07)
export const codeLength = 5;

export const codeDefaultValues = {codes: Array.from({length: codeLength}, () => '')};

// 다섯 칸이 다 찼는지. 칸에는 공백이 들어가지 않는다 (changeCode, pasteCodes 가 지운다)
export const isCodeComplete = (codes) => codes.every(code => code !== '');

const codeIndexes = Array.from({length: codeLength}, (_, index) => index);

const defaultBorderClassName = 'border-[#d6d6d6] focus:border-[rgba(245,67,54,0.4)] dark:border-[#555] dark:focus:border-[rgba(245,67,54,0.4)]';

const errorBorderClassName = 'border-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-brand-primary)]';

// form: useForm({defaultValues: codeDefaultValues}) 의 반환값
// label: 칸 위 제목. 회원앱 트레이너 등록은 '코드 번호', 트레이너앱 헬스장 추가는 Figma 수정본대로 '헬스장 가입 코드' 다
// onComplete: 다섯 칸이 다 찼을 때 부르는 함수 (이어 붙인 코드를 받는다)
export default function CodeInputGroup({form, label = '코드 번호', onComplete, help, isError = false}) {
    const {register, getValues, setValue, setFocus} = form;
    const labelId = useId();

    // 다섯 칸이 다 찼으면 이어 붙인 코드로 onComplete 를 부른다
    const notifyIfComplete = () => {
        const codes = getValues('codes');
        if (isCodeComplete(codes)) onComplete(codes.join(''));
    };

    // 공백은 코드 글자가 아니라 지우고 그 칸에 머문다 (붙여넣기와 같은 기준). 글자를 넣으면 다음 칸으로 넘어간다
    const changeCode = (index, event) => {
        const code = event.target.value.replace(/\s/g, '');
        if (code !== event.target.value) setValue(`codes.${index}`, code);
        if (code && index < codeLength - 1) setFocus(`codes.${index + 1}`);
        if (code) notifyIfComplete();
    };

    // 지우기는 칸 안 커서 자리와 상관없이 직접 지운다. 앞 칸으로 옮겨 가면 커서가 글자 앞에 놓일 수 있어, 기본 지우기로는 앞 칸으로 가기만 하고 글자가 지워지지 않았다
    // 한글 입력을 조합하는 중이면 조합 중인 글자를 지우는 기본 동작에 맡긴다
    const deleteCode = (index, event) => {
        if (event.key !== 'Backspace' || event.nativeEvent.isComposing) return;
        event.preventDefault();
        if (getValues(`codes.${index}`)) {
            setValue(`codes.${index}`, '');
            return;
        }
        if (index === 0) return;
        setValue(`codes.${index - 1}`, '');
        setFocus(`codes.${index - 1}`);
    };

    // 칸이 모자라면 남는 글자는 버리고, 마지막으로 채운 칸 다음 칸(다 채웠으면 마지막 칸)으로 넘어간다
    const pasteCodes = (index, event) => {
        event.preventDefault();
        const pastedCharacters = [...event.clipboardData.getData('text').replace(/\s/g, '')].slice(0, codeLength - index);
        pastedCharacters.forEach((character, offset) => setValue(`codes.${index + offset}`, character));
        setFocus(`codes.${Math.min(index + pastedCharacters.length, codeLength - 1)}`);
        // 붙여넣은 글자가 없으면(공백만 붙여넣음) 칸이 그대로라 다시 알리지 않는다
        if (pastedCharacters.length > 0) notifyIfComplete();
    };

    return (
        // Figma 코드 묶음은 화면 여백(20px)보다 4px 안쪽(24px)에 있다
        <div className="mx-[4px] mt-[42px] flex flex-col gap-[var(--prot-shared-itemspacing-8-010000228881836,8.01px)] pb-[var(--prot-shared-paddingbottom-14,14px)]">
            <p id={labelId} className="font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{label}</p>
            <div role="group" aria-labelledby={labelId} className="flex h-[69px] gap-[var(--prot-shared-itemspacing-4,4px)]">
                {codeIndexes.map(index => (
                    <input
                        key={index}
                        type="text"
                        maxLength={1}
                        autoComplete="off"
                        autoCapitalize="characters"
                        autoCorrect="off"
                        spellCheck={false}
                        aria-label={`코드 ${index + 1}번째 글자`}
                        {...register(`codes.${index}`, {onChange: event => changeCode(index, event)})}
                        onKeyDown={event => deleteCode(index, event)}
                        onFocus={event => event.target.select()}
                        onPaste={event => pasteCodes(index, event)}
                        className={`h-full w-full min-w-0 flex-1 rounded-[var(--prot-shared-cornerradius-14,14px)] border ${isError ? errorBorderClassName : defaultBorderClassName} bg-transparent text-center font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] caret-[var(--prot-color-brand-primary)] outline-none dark:text-[color:var(--prot-dark-text-primary)]`}
                    />
                ))}
            </div>
            {help && (
                <p role={isError ? 'alert' : undefined} className={`text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${isError ? 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]' : 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]'}`}>{help}</p>
            )}
        </div>
    );
}
