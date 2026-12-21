'use client';

import {useEffect, useRef} from "react";
import {usePathname} from "next/navigation";
import {useDispatch, useSelector} from "react-redux";
import {actions} from "@/app/store";
import useAppPluginListener from "@/hooks/useAppPluginListener";
import {GUARD_AUTH_API} from "@/lib/api/guardAuthApis";
import {AUTH_GUARDS, BACKGROUND_REQUEST_HANDLING_401_CONFIG} from "@/lib/util/constants";
import {getTokenPayload} from "@/lib/util/utils";

const RENEW_AFTER = 1000 * 60 * 60 * 24;

export default function AppTokenRenewal({guard}) {
    const {tokenKey} = AUTH_GUARDS[guard];
    const token = useSelector(state => state.app[tokenKey]);
    const dispatch = useDispatch();
    const pathname = usePathname();
    const isRenewingRef = useRef(false);
    const tokenRef = useRef(token);
    tokenRef.current = token;

    const renewIfOld = () => {
        const currentToken = tokenRef.current;
        if (currentToken === null || isRenewingRef.current) return;

        const {iat, exp} = getTokenPayload(currentToken);
        const now = Date.now();
        if (exp * 1000 <= now || now - iat * 1000 < RENEW_AFTER) return;

        isRenewingRef.current = true;
        GUARD_AUTH_API[guard].renewToken({}, BACKGROUND_REQUEST_HANDLING_401_CONFIG)
            .then(response => dispatch(actions.renewToken({guard, previousToken: currentToken, token: response.data.data.token})))
            .catch(error => console.error('로그인 토큰을 재발급하지 못했습니다.', error))
            .finally(() => {
                isRenewingRef.current = false;
            });
    };

    useEffect(() => {
        renewIfOld();
    }, [token, pathname]);

    useAppPluginListener('appStateChange', ({isActive}) => {
        if (isActive) renewIfOld();
    });

    useEffect(() => {
        const renewWhenVisible = () => {
            if (document.visibilityState === 'visible') renewIfOld();
        };
        document.addEventListener('visibilitychange', renewWhenVisible);
        return () => document.removeEventListener('visibilitychange', renewWhenVisible);
    }, []);

    return null;
}
