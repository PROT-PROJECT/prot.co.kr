import React, { useState } from 'react';
import Error from "@/components/Error";
import verifyNumbersApi from '@/lib/api/verifyNumbersApi';

// 리덕스
import {useDispatch} from "react-redux";
import {actions} from "@/app/store";

function InputVerifyNumber({ contactValue, authCodeValue, verifyNumberState, setVerifyNumberState, onChange}) {
    const [state, setState] = useState(1)

    const dispatch = useDispatch();

    // 번호 보내기
    function store(e) {
        e.preventDefault();
        verifyNumbersApi.store({
            contact: contactValue
        },(response) => {
            setState(2);
            // 전역 메시지 팝업(components/Message) 대신 alert 사용
            // dispatch(actions.setMessage(message));
        });
    }

    function update(e) {
        e.preventDefault();
        verifyNumbersApi.update({
            contact: contactValue,
            number: authCodeValue,
        },(response) => {
            setState(3);
            setVerifyNumberState(true)
        });
    }



    return (
        <div>
            <div className="flex flex-vc">
                <div className={`input-box flex-1 mx560 mr8 ${verifyNumberState ? "readonly" : "" }`}>
                    <input
                        type="text"
                        name="contact"
                        value={contactValue}
                        onChange={(e) => {
                            const value = e.target.value;
                            if (!isNaN(value) && value.length <= 11) {
                                onChange(e);
                            }
                        }}
                        placeholder="연락처"
                        readOnly={verifyNumberState}
                        inputMode="numeric"
                    />
                </div>
                {
                    !verifyNumberState ?
                        <div className="button-box w120 w-lg-90">
                            <a href="#" className={`btn ${ contactValue ? "btn-bd-black" : "btn-lightgray"} h40 px0 flex-1` }
                                onClick={store}
                            >
                                연락처 확인
                            </a>
                        </div>
                    :""
                }
            </div>
            {
                state == 2 ?
                    <div className="flex flex-vc mt8">
                        <div className="input-box flex-1 mx560 mr8">
                            <input
                                type="text"
                                name="authCode"
                                value={authCodeValue}
                                onChange={onChange}
                                placeholder="인증번호"
                            />
                        </div>
                        <div className="button-box w120 w-lg-90">
                            <a href="#" className="btn btn-bd-black h40 px0 flex-1"
                            onClick={update}
                            >
                                확인
                            </a>
                        </div>
                    </div>
                    : ""
            }
            {
                verifyNumberState ?
                    <div className="m-input-help type01">*인증이 완료되었습니다.</div>
                :""
            }
            <Error name={'contact'} />
        </div>
    );
}

export default InputVerifyNumber;
