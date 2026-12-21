"use client";
import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import noticesApi from "@/lib/api/noticesApi";
import trainerNoticesApi from "@/lib/api/trainer/trainerNoticesApi";

const REQUEST_CONFIG = { skipAlert: true, skipErrorPage: true };

const VIEW_APIS = {
    notices: noticesApi,
    trainerNotices: trainerNoticesApi,
};

const viewedKeys = new Set();

export default function ViewCounter({ type, id }) {
    const { mutate } = useMutation({
        mutationFn: () => VIEW_APIS[type].view(id, REQUEST_CONFIG),
    });

    useEffect(() => {
        const viewedKey = `${type}-${id}`;
        if (viewedKeys.has(viewedKey)) return;

        viewedKeys.add(viewedKey);
        mutate();
    }, [type, id, mutate]);

    return null;
}
