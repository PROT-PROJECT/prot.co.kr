'use client';

import {useState} from "react";
import CenterDetailSheet from "@/components/app/CenterDetailSheet";
import InitialLinkCard from "@/components/user/InitialLinkCard";
import useAuth from "@/hooks/useAuth";
import {getNameInitial} from "@/lib/util/utils";

const linkLabel = '상세';

export default function ConsultGymCard({className}) {
    const {user: me} = useAuth();
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    return (
        <>
            <InitialLinkCard
                initial={getNameInitial(me.center.name)}
                name={me.center.name}
                description={me.center.address}
                linkLabel={linkLabel}
                variant="gym"
                className={className}
                onLinkClick={() => setIsDetailOpen(true)}
                linkProps={{'aria-haspopup': 'dialog', 'aria-expanded': isDetailOpen}}
            />
            <CenterDetailSheet isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} centerId={me.center.id}/>
        </>
    );
}
