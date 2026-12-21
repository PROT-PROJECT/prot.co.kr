'use client';

import NewsSearch from "@/components/app/NewsSearch";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";

export default function TrainerNewsSearch({className}) {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();

    if (isChecked && !hasCenter) return null;

    return <NewsSearch variant="trainer" className={className} enabled={canLoadCenterData}/>;
}
