// 헬스장 자체 계약서(PDF, 사진)를 쪽 그림(JPEG data URL)으로 바꾼다. 앱 웹뷰는 PDF 를 그리지 못해 올릴 때 그림으로 저장한다
export const MAX_CONTRACT_PAGES = 10;
const WIDTH = 1200;
// 서버는 한 쪽을 700,000자까지 받는다. 넘으면 화질을 낮춘다
const MAX_PAGE_LENGTH = 650_000;

const toJpeg = source => {
    const {width, height} = source;
    const scale = Math.min(1, WIDTH / width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    const page = canvas.toDataURL('image/jpeg', 0.8);
    return page.length <= MAX_PAGE_LENGTH ? page : canvas.toDataURL('image/jpeg', 0.5);
};

export async function toContractPages(file) {
    if (file.type !== 'application/pdf') {
        return [toJpeg(await createImageBitmap(file))];
    }
    const pdfjs = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
    const task = pdfjs.getDocument({data: await file.arrayBuffer()});
    const document_ = await task.promise;
    try {
        if (document_.numPages > MAX_CONTRACT_PAGES) throw new RangeError('too many pages');
        const canvases = [];
        for (let number = 1; number <= document_.numPages; number++) {
            const page = await document_.getPage(number);
            const viewport = page.getViewport({scale: WIDTH / page.getViewport({scale: 1}).width});
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(viewport.width);
            canvas.height = Math.round(viewport.height);
            await page.render({canvas, viewport}).promise;
            canvases.push(canvas);
        }
        return canvases.map(toJpeg);
    } finally {
        await task.destroy();
    }
}
