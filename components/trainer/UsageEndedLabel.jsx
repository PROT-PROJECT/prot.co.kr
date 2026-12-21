import {captionClassName, secondaryTextClassName} from "@/components/trainer/trainerClassNames";

export default function UsageEndedLabel() {
    return <span className={`flex-none font-medium whitespace-nowrap ${captionClassName} ${secondaryTextClassName}`}>이용 종료</span>;
}
