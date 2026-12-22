import React, { useEffect, useState } from "react";
import Error from "@/components/Error";
import {DAUM_POSTCODE_SCRIPT_URL} from "@/lib/util/constants";
export default function InputAddress({ form, setForm, addressType, disabled = false }) {
    const [isSearching, setIsSearching] = useState(false);
    const addressField = addressType ? `${addressType}_address` : "address";
    const addressDetailField = addressType ? `${addressType}_address_detail` : "address_detail";

    useEffect(() => {
        if (typeof window === "undefined") return;

        if (!window.daum || !window.daum.Postcode) {
            const script = document.createElement("script");
            script.src = DAUM_POSTCODE_SCRIPT_URL;
            script.async = true;
            document.body.appendChild(script);
        }
    }, []);

    const handleAddressSearch = () => {
        if (!window.daum || !window.daum.Postcode) {
            alert("주소 검색 서비스를 불러오는 중입니다. 잠시 후 다시 시도해주세요.");
            return;
        }

        // 검색 컨테이너 먼저 보이기
        setIsSearching(true);

        // DOM이 렌더링된 후에 embed 실행
        setTimeout(() => {
            const container = document.getElementById(`addressSearchContainer_${addressType}`);
            if (container) {
                new window.daum.Postcode({
                    oncomplete: (data) => {
                        const extraAddress = [data.bname, data.buildingName].filter(Boolean).join(", ");
                        const fullAddress = `${data.address}${extraAddress ? ` (${extraAddress})` : ""}`;

                        setForm((prev) => ({
                            ...prev,
                            [addressField]: fullAddress,
                        }));

                        // 검색 완료 후 컨테이너 숨기기
                        setIsSearching(false);
                    },
                    // 웹뷰에서 팝업 차단 문제 해결을 위해 embed 모드 사용
                    width: '100%',
                    height: '100%',
                    maxSuggestItems: 5
                }).embed(container);
            }
        }, 100);
    };


    return (
        <div>
            {/* 주소 입력 (주소 검색 버튼 포함) */}
            <div className="input-box" style={{display: 'flex', gap: '6px', alignItems: 'center'}}>
                <input
                    type="text"
                    className="form-control"
                    name={addressField}
                    placeholder="주소를 검색해 주세요."
                    value={form[addressField] || ""}
                    readOnly
                    disabled={disabled}
                    onClick={disabled ? undefined : handleAddressSearch}
                    style={{cursor: disabled ? 'default' : 'pointer'}}
                />
                {!disabled && (
                    <button
                        type="button"
                        className="btn btn-outline-dark btn-sm"
                        onClick={handleAddressSearch}
                        style={{whiteSpace: 'nowrap'}}
                    >
                        검색
                    </button>
                )}
            </div>
            <Error name={addressField} />

            {/* 주소 검색 embed 컨테이너 */}
            {isSearching && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100vh',
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    zIndex: 9999,
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '20px'
                }}>
                    {/* 닫기 버튼을 최상단에 고정 */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        marginBottom: '10px'
                    }}>
                        <button
                            onClick={() => setIsSearching(false)}
                            style={{
                                backgroundColor: 'white',
                                border: 'none',
                                borderRadius: '50%',
                                width: '40px',
                                height: '40px',
                                fontSize: '20px',
                                cursor: 'pointer',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            ✕
                        </button>
                    </div>

                    {/* 주소 검색 컨테이너 */}
                    <div style={{
                        flex: 1,
                        maxHeight: '70vh',
                        backgroundColor: 'white',
                        borderRadius: '8px',
                        overflow: 'hidden'
                    }}>
                        <div
                            id={`addressSearchContainer_${addressType}`}
                            style={{
                                width: '100%',
                                height: '100%'
                            }}
                        ></div>
                    </div>
                </div>
            )}

            {/* 상세주소 입력 */}
            <div style={{marginTop: 6}}>
                <input
                    type="text"
                    className="form-control"
                    name={addressDetailField}
                    placeholder="상세주소를 입력해 주세요."
                    value={form[addressDetailField] || ""}
                    onChange={disabled ? undefined : (e) =>
                        setForm({
                            ...form,
                            [addressDetailField]: e.target.value,
                        })
                    }
                    disabled={disabled}
                />
            </div>
            <Error name={addressDetailField} />
        </div>
    );
}
