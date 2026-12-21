'use client';

import Skeleton from "@/components/app/Skeleton";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";

export default function OwnerCurrentCenterName({separator = ''}) {
    const {data: center, isLoading} = useOwnerCenterQuery();

    if (isLoading) return <><Skeleton as="span" className="inline-block h-[0.9em] w-[96px] rounded-[4px] align-middle"/>{separator}</>;
    if (center === undefined) return null;

    return `${center.name}${separator}`;
}
