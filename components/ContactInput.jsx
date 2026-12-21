import {useController} from "react-hook-form";
import {addHyphen, sanitizeContact} from "@/lib/util/utils";

export default function ContactInput({control, name, rules = {}, readOnly = false, placeholder = "", id, className = "textfield", labelClassName, autoComplete}) {
    const {field} = useController({control, name, rules});

    return (
        <label className={labelClassName}>
            <input
                id={id}
                type="tel"
                autoComplete={autoComplete}
                className={className}
                placeholder={placeholder}
                readOnly={readOnly}
                value={addHyphen(field.value || "")}
                onChange={(e) => field.onChange(sanitizeContact(e.target.value))}
                onBlur={field.onBlur}
                ref={field.ref}
            />
        </label>
    );
}
