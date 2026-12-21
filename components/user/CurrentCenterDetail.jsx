'use client';

import CenterDetail from "@/components/app/CenterDetail";
import useMe from "@/hooks/useMe";

export default function CurrentCenterDetail() {
    const me = useMe();

    return <CenterDetail centerId={me.center.id} centerName={me.center.name}/>;
}
