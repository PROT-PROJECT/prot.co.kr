'use client';

import {Controller} from "react-hook-form";
import {extractNumber, formatNumber, limitString} from "@/lib/util/utils";
import {modalInputClassName, modalInvalidInputClassName, modalUnitClassName} from "@/components/owner/ownerClassNames";

const priceMaxLength = 10;

export default function OwnerPriceInput({control, name, id, placeholder = '', isInvalid = false}) {
    return (
        <div className="relative">
            <Controller
                control={control}
                name={name}
                render={({field}) => (
                    <input
                        id={id}
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder={placeholder}
                        aria-invalid={isInvalid}
                        value={field.value ? formatNumber(field.value) : ''}
                        onChange={event => field.onChange(limitString(extractNumber(event.target.value), priceMaxLength))}
                        onBlur={field.onBlur}
                        ref={field.ref}
                        className={`pr-[11.863px] pl-[27.3px] ${isInvalid ? modalInvalidInputClassName : modalInputClassName}`}
                    />
                )}
            />
            <span className={`left-[12.017px] ${modalUnitClassName}`}>₩</span>
        </div>
    );
}
