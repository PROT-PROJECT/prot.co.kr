'use client';

import {useId} from "react";

export const codeLength = 5;

export const codeDefaultValues = {codes: Array.from({length: codeLength}, () => '')};

export const isCodeComplete = (codes) => codes.every(code => code !== '');

const codeIndexes = Array.from({length: codeLength}, (_, index) => index);

export default function CodeInputGroup({form, label = '코드 번호', onComplete}) {
    const {register, getValues, setValue, setFocus} = form;
    const labelId = useId();

    const notifyIfComplete = () => {
        const codes = getValues('codes');
        if (isCodeComplete(codes)) onComplete(codes.join(''));
    };

    const changeCode = (index, event) => {
        const code = event.target.value.replace(/\s/g, '');
        if (code !== event.target.value) setValue(`codes.${index}`, code);
        if (code && index < codeLength - 1) setFocus(`codes.${index + 1}`);
        if (code) notifyIfComplete();
    };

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

    const pasteCodes = (index, event) => {
        event.preventDefault();
        const pastedCharacters = [...event.clipboardData.getData('text').replace(/\s/g, '')].slice(0, codeLength - index);
        pastedCharacters.forEach((character, offset) => setValue(`codes.${index + offset}`, character));
        setFocus(`codes.${Math.min(index + pastedCharacters.length, codeLength - 1)}`);
        if (pastedCharacters.length > 0) notifyIfComplete();
    };

    return (
        <div className="mx-[4px] mt-[42px] flex flex-col gap-[var(--prot-shared-itemspacing-8-010000228881836,8.01px)] pb-[var(--prot-shared-paddingbottom-14,14px)]">
            <p id={labelId} className="font-bold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{label}</p>
            <div role="group" aria-labelledby={labelId} className="flex h-[69px] gap-[var(--prot-shared-itemspacing-4,4px)]">
                {codeIndexes.map(index => (
                    <input
                        key={index}
                        type="text"
                        maxLength={1}
                        autoComplete="off"
                        aria-label={`코드 ${index + 1}번째 글자`}
                        {...register(`codes.${index}`, {onChange: event => changeCode(index, event)})}
                        onKeyDown={event => deleteCode(index, event)}
                        onFocus={event => event.target.select()}
                        onPaste={event => pasteCodes(index, event)}
                        className="h-full w-full min-w-0 flex-1 rounded-[var(--prot-shared-cornerradius-14,14px)] border border-[#d6d6d6] bg-transparent text-center font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] caret-[var(--prot-color-brand-primary)] outline-none focus:border-[rgba(245,67,54,0.4)] dark:border-[#555] dark:text-[color:var(--prot-dark-text-primary)] dark:focus:border-[rgba(245,67,54,0.4)]"
                    />
                ))}
            </div>
        </div>
    );
}
