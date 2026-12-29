import {useController} from "react-hook-form";
import {addHyphen, sanitizeContact} from "@/lib/util/utils";
import {sanitizeMobileContact} from "@/lib/util/mobileNumber";

// className, labelClassName 은 Tailwind 화면에서 입력창과 감싸는 label 의 모양을 바꿀 때 준다 (기본은 기존 textfield)
// autoComplete: 앱 로그인, 가입처럼 자기 번호를 넣는 칸이면 'tel-national' 을 줘서 휴대폰이 저장된 내 번호를 추천하게 한다. 다른 사람 번호를 넣는 칸(회원, 트레이너 등록)은 주지 않는다
// isMobile: 본인 휴대폰 번호 칸이면 준다. 10..., +82 10... 을 010... 으로 바꾼다 (지점 전화, 1588 같은 대표번호 칸에는 주지 않는다)
export default function ContactInput({control, name, rules = {}, readOnly = false, placeholder = "", id, className = "textfield", labelClassName, autoComplete, isMobile = false}) {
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
                onChange={(e) => field.onChange((isMobile ? sanitizeMobileContact : sanitizeContact)(e.target.value))}
                onBlur={field.onBlur}
                ref={field.ref}
            />
        </label>
    );
}
