import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Form, Input, message } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { login, register } from '../../repo/auth';
import { getAccessToken, setAccessToken } from '../../hooks/auth';

const Login: React.FC = () => {
    const navigate = useNavigate();
    const [mode, setMode] = useState<'login' | 'register'>('login');

    useEffect(() => {
        if (getAccessToken()) {
            navigate('/home', { replace: true });
        }
    }, []);

    const onLogin = async (values: { username: string; password: string }) => {
        try {
            const res: any = await login(values);
            if (res?.code === 0) {
                setAccessToken(res.data);
                message.success('登录成功');
                navigate('/');
            } else {
                message.error(res?.data?.message || '登录失败');
            }
        } catch (err) {
            console.error(err);
            message.error('登录异常');
        }
    };

    const onRegister = async (values: { email: string; username: string; password: string }) => {
        try {
            const res: any = await register(values);
            if (res?.code === 0) {
                setAccessToken(res.data);
                message.success('注册成功，已自动登录');
                navigate('/');
            } else {
                message.error(res?.data?.message || '注册失败');
            }
        } catch (err) {
            console.error(err);
            message.error('注册异常');
        }
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 16,
                position: 'relative',
                background: '#111',
            }}
        >
            {/* 返回按钮 */}
            <Button
                type="link"
                icon={<ArrowLeftOutlined style={{ fontSize: 18, color: '#ddd' }} />}
                onClick={() => navigate(-1)}
                style={{
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    color: '#ddd',
                }}
            >
                返回
            </Button>

            {/* 登录/注册卡片 */}
            <div
                style={{
                    width: '100%',
                    maxWidth: 380,
                    background: '#1a1a1a',
                    padding: '28px 24px 24px',
                    borderRadius: 20,
                    boxShadow: '0 12px 36px rgba(0,0,0,0.4)',
                    color: '#fff',
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <img src="/logo.svg" alt="app" style={{ maxWidth: 220 }} />
                    <div style={{ fontSize: 20, fontWeight: 600, color: '#FFA500', marginTop: 4 }}>
                        {mode === 'login' ? '登录游戏中心' : '注册新账号'}
                    </div>
                </div>

                <Form layout="vertical" onFinish={mode === 'login' ? onLogin : onRegister}>
                    {mode === 'register' && (
                        <Form.Item
                            name="email"
                            label={<span style={{ fontSize: 14, color: '#bbb' }}>邮箱</span>}
                            rules={[
                                { required: true, message: '请输入邮箱' },
                                { type: 'email', message: '邮箱格式不正确' },
                            ]}
                        >
                            <Input
                                placeholder="you@example.com"
                                size="large"
                                style={{ borderRadius: 8, background: '#222', color: '#fff' }}
                            />
                        </Form.Item>
                    )}

                    <Form.Item
                        name="username"
                        label={<span style={{ fontSize: 14, color: '#bbb' }}>用户名</span>}
                        rules={[{ required: true, message: '请输入用户名' }]}
                    >
                        <Input
                            placeholder="用户名"
                            size="large"
                            style={{ borderRadius: 8, background: '#222', color: '#fff' }}
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        label={<span style={{ fontSize: 14, color: '#bbb' }}>密码</span>}
                        rules={[{ required: true, message: '请输入密码' }]}
                    >
                        <Input.Password
                            placeholder="******"
                            size="large"
                            style={{ borderRadius: 8, background: '#222', color: '#fff' }}
                        />
                    </Form.Item>

                    <Button
                        htmlType="submit"
                        block
                        size="large"
                        style={{
                            marginTop: 8,
                            borderRadius: 8,
                            fontWeight: 500,
                            letterSpacing: 1,
                            background: 'linear-gradient(to right, #FFA500, #FF9900)',
                            border: 'none',
                            color: '#fff',
                        }}
                    >
                        {mode === 'login' ? '登 录' : '注 册'}
                    </Button>
                </Form>

                {/* 底部切换 */}
                <div style={{ textAlign: 'center', marginTop: 12, fontSize: 14, color: '#aaa' }}>
                    {mode === 'login' ? (
                        <>
                            没有账号？{' '}
                            <span
                                onClick={() => setMode('register')}
                                style={{ color: '#FFBB44', cursor: 'pointer' }}
                            >
								注册
							</span>
                        </>
                    ) : (
                        <>
                            已有账号？{' '}
                            <span
                                onClick={() => setMode('login')}
                                style={{ color: '#FFBB44', cursor: 'pointer' }}
                            >
								登录
							</span>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
