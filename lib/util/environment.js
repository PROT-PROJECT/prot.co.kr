const current = () => process.env.NEXT_PUBLIC_API_URL || '';

export const isLocal = () => ['127.0.0.1', 'localhost'].some(marker => current().includes(marker));
