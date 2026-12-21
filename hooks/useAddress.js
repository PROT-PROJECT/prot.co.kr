import {useCallback, useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {setIsOpen} from "@/app/slices/addressSlice";
import {DAUM_POSTCODE_SCRIPT_URL} from "@/lib/util/constants";

const isPostcodeLoaded = () => Boolean(window.daum && window.daum.Postcode);

export default function useAddress() {
    const dispatch = useDispatch();
    const {isOpen} = useSelector(state => state.address);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        if (isPostcodeLoaded()) {
            setIsReady(true);
            return;
        }

        let script = document.querySelector(`script[src="${DAUM_POSTCODE_SCRIPT_URL}"]`);
        if (!script) {
            script = document.createElement('script');
            script.src = DAUM_POSTCODE_SCRIPT_URL;
            script.async = true;
            document.body.appendChild(script);
        }

        const markReady = () => setIsReady(isPostcodeLoaded());
        script.addEventListener('load', markReady);
        return () => script.removeEventListener('load', markReady);
    }, []);

    const open = useCallback(() => {
        dispatch(setIsOpen(true));
        return new Promise(resolve => {
            new window.daum.Postcode({
                oncomplete: (data) => {
                    dispatch(setIsOpen(false));
                    resolve(data);
                },
                onclose: () => {
                    dispatch(setIsOpen(false));
                },
            }).open();
        });
    }, [dispatch]);

    const close = () => {
        dispatch(setIsOpen(false));
    };

    return {
        open,
        close,
        isOpen,
        isReady,
    };
}
