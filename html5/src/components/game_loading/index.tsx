import React from 'react';
import {Spin} from 'antd';

const GameLoading: React.FC = () => {
    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 9999,
                background: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(2px)',
            }}
        >
            <Spin size="large" tip="正在启动游戏..."/>
        </div>
    );
};

export default GameLoading;
