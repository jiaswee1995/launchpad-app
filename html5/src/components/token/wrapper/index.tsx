import React, {useEffect, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {getAccessToken} from '../../../hooks/auth';
import {jwtDecode} from 'jwt-decode';
import {Button, Modal} from 'antd';
import {Env, getEnv} from '../../../repo/config';

interface DecodedToken {
    userId: string;
    exp: number;
}

interface TokenCheckWrapperProps {
    children: React.ReactNode;
}

const TokenCheckWrapper: React.FC<TokenCheckWrapperProps> = ({children}) => {
    const navigate = useNavigate();
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [questionAnswered, setQuestionAnswered] = useState(false);

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
    };

    const handleAnswer = (answer: boolean) => {
        setQuestionAnswered(answer);
        setIsModalVisible(false);
    };

    useEffect(() => {
        getEnv().then(() => {
            console.log(`当前版本: v${Env.lastUpdate}`);
        });

        const checkToken = () => {
            getEnv().then((_) => {
            });
            if (typeof window === 'undefined') return; // SSR 安全处理

            const token = getAccessToken();

            if (window.location.pathname === '/' || window.location.pathname === '/login') {
                return;
            }

            if (!token) {
                console.log('Token 已失效或不存在，跳转到登录页');
                // navigate('/login');
            } else {
                try {
                    const decodedToken: DecodedToken = jwtDecode(token);
                    const expiration = decodedToken.exp;
                    const currentTime = Math.floor(Date.now() / 1000);
                    const timeRemaining = expiration - currentTime;

                    if (timeRemaining <= 300) {
                        if (!questionAnswered) {
                            showModal();
                        }
                    }
                } catch (e) {
                    console.error('JWT 解析失败:', e);
                    // navigate('/login');
                }
            }
        };

        if (!intervalRef.current) {
            intervalRef.current = setInterval(checkToken, 5000);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [navigate, questionAnswered]);

    return (
        <>
            {children}

            <Modal
                title="简单验证"
                open={isModalVisible}
                onCancel={handleCancel}
                footer={null}
                closable={false}
                maskClosable={false}
            >
                <p>4 + 5 = ?</p>
                <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <Button onClick={() => handleAnswer(false)}>不是</Button>
                    <Button type="primary" onClick={() => handleAnswer(true)}>是</Button>
                </div>
            </Modal>
        </>
    );
};

export default TokenCheckWrapper;
