'use client';

import {Controller} from "react-hook-form";
import InputEditor from "@/components/InputEditor";

// react-hook-form 폼의 칸에 공용 InputEditor 를 붙인다 (대표 웹 공지 작성, 관리자 공지 수정의 본문)
// InputEditor 는 폼 객체(form, setForm)로 값을 주고받아서, 그 칸 값 하나만 담은 객체로 바꿔 넘긴다
// labelledBy: 칸 이름 글자의 id (글 칸은 contenteditable 이라 label 로 잇지 못한다)
export default function ControlledInputEditor({control, name, height, labelledBy, placeholder}) {
    return (
        <Controller
            control={control}
            name={name}
            render={({field}) => (
                <InputEditor form={{[name]: field.value}} setForm={nextForm => field.onChange(nextForm[name])} name={name} height={height} labelledBy={labelledBy} placeholder={placeholder}/>
            )}
        />
    );
}
