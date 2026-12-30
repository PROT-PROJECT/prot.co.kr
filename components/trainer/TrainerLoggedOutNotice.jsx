'use client';

import {useEffect} from 'react';
import TrainerDialog, {useTrainerDialog} from '@/components/trainer/TrainerDialog';

// 마이에서 로그아웃하면 로그인 첫 화면에 ?loggedOut=1 로 와서 완료 창을 한 번 띄운다 (Figma 1876:53368)
export default function TrainerLoggedOutNotice() {
    const {openDialog, dialogProps} = useTrainerDialog();
    useEffect(() => {
        if (new URLSearchParams(window.location.search).get('loggedOut') !== '1') return;
        window.history.replaceState(window.history.state, '', window.location.pathname);
        openDialog({title: '로그아웃했어요', description: '다시 로그인하면 회원과 일정을 확인할 수 있어요.', confirmLabel: '로그인하기'});
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    return <TrainerDialog {...dialogProps}/>;
}
