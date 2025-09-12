// src/components/LoginPrompt.tsx
import React from 'react';
import { LoginOutlined } from '@ant-design/icons';

interface Props {
    visible: boolean;
    onClose: () => void;
}

const LoginPrompt: React.FC<Props> = ({ visible, onClose }) => {
    if (!visible) return null;

    return (
        <div
            onClick={onClose}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                backgroundColor: 'rgba(0,0,0,0.4)',
                backdropFilter: 'blur(4px)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: 420,
                    margin: '0 auto',
                    background: '#fff',
                    borderTopLeftRadius: 16,
                    borderTopRightRadius: 16,
                    padding: '24px 20px 32px',
                    boxShadow: '0 -4px 12px rgba(0,0,0,0.1)',
                    animation: 'slideUp 0.25s ease',
                    textAlign: 'center',
                }}
            >
                <style>{`
                @keyframes slideUp {
                    from { transform: translateY(100%); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                .login-btn {
                    display: block;
                    width: 100%;
                    padding: 14px 0;
                    border-radius: 12px;
                    font-size: 16px;
                    font-weight: 500;
                    margin-top: 20px;
                    border: none;
                    background: #1677ff;
                    color: white;
                    transition: all 0.2s ease;
                    cursor: pointer;
                }
                .login-btn:hover {
                    filter: brightness(0.95);
                }
            `}</style>

                <LoginOutlined style={{ fontSize: 48, color: '#1677ff', marginBottom: 16 }} />
                <h3 style={{ fontWeight: 600, marginBottom: 8 }}>请先登录</h3>
                <p style={{ color: '#666', marginBottom: 12 }}>登录后即可开始游戏体验</p>
                <button className="login-btn" onClick={() => (window.location.href = '/login')}>
                    立即登录
                </button>
            </div>
        </div>
    );
};

export default LoginPrompt;
