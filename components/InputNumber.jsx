import {extractNumber} from "@/lib/util/utils";

export default function InputNumber({onChange, ...props}) {
  const changeInput = (e) => {
    e.target.value = Math.max(0, extractNumber(e.target.value));
    onChange(e);
  };
  return <input type="number" onInput={changeInput} {...props} />;
}
