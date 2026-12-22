import {useCallback, useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {setIsOpen} from "@/app/slices/addressSlice";
import {DAUM_POSTCODE_SCRIPT_URL} from "@/lib/util/constants";

// 다음 우편번호 스크립트가 들어와 주소 검색을 띄울 수 있는지
const isPostcodeLoaded = () => Boolean(window.daum && window.daum.Postcode);

/*
 * 다음 우편번호 주소 검색 팝업 (대표 웹 설정 헬스장 정보, 대표 가입)
 * 스크립트가 없으면 화면을 열 때 불러오고(같은 스크립트가 이미 있으면 다시 넣지 않는다), 다 불러오면 isReady 가 true 가 된다. 그 전에는 검색 버튼을 막는다
 * open(): 팝업을 띄우고, 주소를 고르면 다음 우편번호 결과(address 가 고른 주소)로 끝나는 Promise 를 준다. 고르지 않고 닫으면 끝나지 않는다
 *   팝업은 누른 동작 안에서 바로 띄운다. 기다렸다 띄우면 브라우저가 팝업을 막을 수 있다
 */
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
