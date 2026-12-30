// 저장, 전송 결과를 화면 아래에 잠깐 알린다 (대표 웹 Figma 16 '결과 / ...' 모습)
export function showToast(message) {
    document.querySelector('[data-toast]')?.remove();

    const toast = document.createElement('div');
    toast.dataset.toast = '';
    toast.role = 'status';
    toast.textContent = message;
    toast.className = 'pointer-events-none fixed bottom-[32px] left-1/2 z-[60] w-[320px] max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-[10px] bg-[#141414] px-[16px] py-[11px] text-center text-[12px] leading-[16px] font-bold text-white shadow-lg dark:bg-[#f4f4f4] dark:text-[#141414]';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}
