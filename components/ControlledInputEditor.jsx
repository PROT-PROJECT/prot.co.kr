'use client';

import {Controller} from "react-hook-form";
import InputEditor from "@/components/InputEditor";

export default function ControlledInputEditor({control, name, height, labelledBy}) {
    return (
        <Controller
            control={control}
            name={name}
            render={({field}) => (
                <InputEditor form={{[name]: field.value}} setForm={nextForm => field.onChange(nextForm[name])} name={name} height={height} labelledBy={labelledBy}/>
            )}
        />
    );
}
