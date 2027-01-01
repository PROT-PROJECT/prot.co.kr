'use client';

import {useRef, useState} from "react";

// 손가락이나 마우스로 그린 서명을 PNG data URL 로 돌려준다. 지우면 null
// 점만 찍은 것은 서명이 아니다. 그은 길이(그림 좌표)가 이만큼은 돼야 돌려준다 (서버도 같은 폭을 본다)
const MIN_LENGTH = 60;

export default function SignaturePad({onChange}) {
    const canvasRef = useRef(null);
    const lastRef = useRef(null);
    const lengthRef = useRef(0);
    // 획을 긋기 전 그림과 길이. 터치가 취소되면 되돌린다
    const beforeRef = useRef(null);
    const [isEmpty, setIsEmpty] = useState(true);

    const point = event => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        return [(event.clientX - rect.left) * canvas.width / rect.width, (event.clientY - rect.top) * canvas.height / rect.height];
    };
    const draw = (from, to) => {
        const context = canvasRef.current.getContext('2d');
        context.strokeStyle = '#111';
        context.lineWidth = 3;
        context.lineCap = 'round';
        context.beginPath();
        context.moveTo(...from);
        context.lineTo(...to);
        context.stroke();
    };
    const finish = () => {
        if (lastRef.current === null) return;
        lastRef.current = null;
        setIsEmpty(false);
        onChange(lengthRef.current >= MIN_LENGTH ? canvasRef.current.toDataURL('image/png') : null);
    };
    const cancel = () => {
        if (lastRef.current === null) return;
        lastRef.current = null;
        const [image, length] = beforeRef.current;
        canvasRef.current.getContext('2d').putImageData(image, 0, 0);
        lengthRef.current = length;
    };
    const clear = () => {
        canvasRef.current.getContext('2d').clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        lengthRef.current = 0;
        setIsEmpty(true);
        onChange(null);
    };

    return (
        <div>
            <canvas
                ref={canvasRef}
                width={600}
                height={240}
                role="img"
                aria-label="서명란"
                onPointerDown={event => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    const canvas = event.currentTarget;
                    beforeRef.current = [canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height), lengthRef.current];
                    lastRef.current = point(event);
                    draw(lastRef.current, lastRef.current);
                }}
                onPointerMove={event => {
                    if (lastRef.current === null) return;
                    const next = point(event);
                    draw(lastRef.current, next);
                    lengthRef.current += Math.hypot(next[0] - lastRef.current[0], next[1] - lastRef.current[1]);
                    lastRef.current = next;
                }}
                onPointerUp={finish}
                onPointerCancel={cancel}
                className="block h-auto w-full touch-none rounded-[12px] border border-[#d0d3da] bg-white"
            />
            <button type="button" onClick={clear} disabled={isEmpty} className="mt-[6px] cursor-pointer underline underline-offset-2 disabled:opacity-40">다시 쓰기</button>
        </div>
    );
}
