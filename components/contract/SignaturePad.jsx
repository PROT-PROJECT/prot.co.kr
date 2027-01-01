'use client';

import {useRef, useState} from "react";

// 손가락이나 마우스로 그린 서명을 PNG data URL 로 돌려준다. 지우면 null
export default function SignaturePad({onChange}) {
    const canvasRef = useRef(null);
    const lastRef = useRef(null);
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
        onChange(canvasRef.current.toDataURL('image/png'));
    };
    const clear = () => {
        canvasRef.current.getContext('2d').clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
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
                    lastRef.current = point(event);
                    draw(lastRef.current, lastRef.current);
                }}
                onPointerMove={event => {
                    if (lastRef.current === null) return;
                    const next = point(event);
                    draw(lastRef.current, next);
                    lastRef.current = next;
                }}
                onPointerUp={finish}
                onPointerCancel={finish}
                className="block h-auto w-full touch-none rounded-[12px] border border-[#d0d3da] bg-white"
            />
            <button type="button" onClick={clear} disabled={isEmpty} className="mt-[6px] cursor-pointer underline underline-offset-2 disabled:opacity-40">다시 쓰기</button>
        </div>
    );
}
