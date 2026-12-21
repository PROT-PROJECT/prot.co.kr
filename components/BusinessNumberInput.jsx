import {useController} from "react-hook-form";
import {addHyphen, sanitizeBusinessNumber} from "@/lib/util/utils";

export default function BusinessNumberInput({control, name, rules = {}, readOnly = false, placeholder = "", id, className = "textfield", labelClassName}) {
    const {field} = useController({control, name, rules});

    return (
        <label className={labelClassName}>
            <input
                id={id}
                name={name}
                type="text"
                inputMode="numeric"
                className={className}
                placeholder={placeholder}
                readOnly={readOnly}
                value={addHyphen(field.value || "", true)}
                onChange={(e) => field.onChange(sanitizeBusinessNumber(e.target.value))}
                onBlur={field.onBlur}
                ref={field.ref}
            />
        </label>
    );
}
