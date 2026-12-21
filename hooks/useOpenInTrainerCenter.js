'use client';

import {useRef} from "react";
import {useRouter} from "next/navigation";
import useAuth from "@/hooks/useAuth";
import useSelectTrainerCenterMutation from "@/hooks/useSelectTrainerCenterMutation";
import {useTrainerUserSync} from "@/components/trainer/TrainerUserSync";

export default function useOpenInTrainerCenter() {
    const router = useRouter();
    const {user, isAuthenticated} = useAuth('trainer');
    const {isChecked} = useTrainerUserSync();
    const targetHrefRef = useRef(null);
    const {mutate: selectCenter, isPending} = useSelectTrainerCenterMutation({onSelected: () => router.push(targetHrefRef.current)});

    const needsCenterSelect = (centerId) => centerId !== null && isAuthenticated && (!isChecked || centerId !== user.center_id);

    const selectCenterAndOpen = (href, centerId) => {
        if (isPending) return;

        targetHrefRef.current = href;
        selectCenter(centerId);
    };

    const openInCenter = (href, centerId) => {
        if (needsCenterSelect(centerId)) {
            selectCenterAndOpen(href, centerId);
            return;
        }
        router.push(href);
    };

    const handleLinkClick = (event, href, centerId) => {
        if (!needsCenterSelect(centerId)) return;

        event.preventDefault();
        selectCenterAndOpen(href, centerId);
    };

    return {openInCenter, handleLinkClick};
}
