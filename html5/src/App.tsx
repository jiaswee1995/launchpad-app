import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from './pages/home';
import Wallet from './pages/wallet';
import Profile from './pages/profile';
import Game from './pages/game';
import Login from './pages/login';
import TabLayout from './layouts';
import InstallButton from "./components/pwa_install_manager";
import { useEffect, useState } from "react";
import Join from "./pages/join";
import P2pTrading from "./pages/p2p";
import { ConfigProvider, theme, Modal, Button } from 'antd';
import Notice from "./pages/notice";
import NoticeDetail from "./pages/notice_detail";
import Chat from "./pages/chat";
import { subscribeToPush } from "./push";

const App = () => {
    const [isPwaMode, setIsPwaMode] = useState(false);
    const [showPermissionModal, setShowPermissionModal] = useState(false);
    const isLocalhost = window.location.hostname === 'localhost';

    useEffect(() => {
        const isPWA =
            window.matchMedia('(display-mode: standalone)').matches ||
            (window.navigator as any).standalone === true;

        setIsPwaMode(isPWA);

        if (isPWA) {
            setTimeout(() => setShowPermissionModal(false), 1000); // 延迟 1s 提示
        }
    }, []);

    const handlePermission = async () => {
        setShowPermissionModal(false);
        try {
            await subscribeToPush();
        } catch (err) {
            console.error('订阅失败:', err);
        }
    };

    return (
        <ConfigProvider
            theme={{
                algorithm: theme.darkAlgorithm,
                token: {
                    colorPrimary: '#FFBB44',
                    borderRadius: 12,
                },
            }}
        >
            <BrowserRouter>
                {!isPwaMode && !isLocalhost && (
                    <div style={{ background: '#fff', padding: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <img src="/logo.svg" alt="ctunai" style={{ height: 28 }} />
                            <span style={{ fontWeight: 500 }}>CTUNAI App Download</span>
                        </div>
                        <InstallButton />
                    </div>
                )}

                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route
                        path="/*"
                        element={
                            <TabLayout>
                                <Routes>
                                    <Route path="/" element={<Home />} />
                                    <Route path="/game" element={<Game />} />
                                    <Route path="/wallet" element={<Wallet />} />
                                    <Route path="/join" element={<Join />} />
                                    <Route path="/notice" element={<Notice />} />
                                    <Route path="/notice/:id" element={<NoticeDetail />} />
                                    <Route path="/profile" element={<Profile />} />
                                    <Route path="/chat" element={<Chat />} />
                                </Routes>
                            </TabLayout>
                        }
                    />
                    <Route path="/p2p" element={<P2pTrading />} />
                </Routes>
            </BrowserRouter>

            {/* 👇 权限请求弹窗 */}
            <Modal
                open={showPermissionModal}
                closable={false}
                footer={null}
                centered
            >
                <div style={{ textAlign: 'center' }}>
                    <p>为了接收游戏通知，请允许推送权限</p>
                    <Button type="primary" onClick={handlePermission}>
                        允许通知
                    </Button>
                </div>
            </Modal>
        </ConfigProvider>
    );
};

export default App;
