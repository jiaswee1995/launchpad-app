import React, {useEffect, useState} from 'react';
import { useNavigate } from 'react-router-dom';
import {
    CustomerServiceOutlined,
    FileTextOutlined,
    LogoutOutlined,
    // PayCircleOutlined,
    RightOutlined,
} from '@ant-design/icons';
import {message, Modal} from 'antd';
import { getAccessToken, removeAccessToken } from '../../hooks/auth';
import { get_profile } from '../../repo/user';
import './index.css';
import {logout} from "../../repo/auth";

const ProfilePage: React.FC = () => {
    const navigate = useNavigate();
    const isLoggedIn = !!getAccessToken();
    const [showModal, setShowModal] = useState(false);
    const [profile, setProfile] = useState<any>({});

    const userLevel = 1;
    // const fans = 0;
    // const followers = 0;
    // const friends = 0;

    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/login', { replace: true });
        }
    }, [isLoggedIn, navigate]);

    useEffect(() => {
        const getProfile = async () => {
            const res: any = await get_profile({});
            if (res?.code === 0) {
                setProfile(res.data);
            } else {
                message.error('获取充值地址失败');
            }
        };
        getProfile();
    }, []);

    const handleLogout = async () => {
        await logout({});
        removeAccessToken();
        navigate('/');
    };

    const handleSupportClick = () => setShowModal(true);

    const menuList = [
        { icon: <FileTextOutlined />, text: '我的积分记录', onClick: () => navigate('/wallet') },
        // { icon: <PayCircleOutlined />, text: '我的投资', onClick: () => navigate('/join') },
        { icon: <CustomerServiceOutlined />, text: '联系客服', onClick: handleSupportClick },
    ];

    const getMedal = (level: number) => {
        return <span className="badge">LV.{level}</span>;
    };

    return (
        <div className="profile-container">
            {/* 顶部区域 */}
            <div className="profile-header">
                <img src="/assets/flappybird.png" alt="avatar" className="avatar" />
                <div className="username-section">
                    <div className="username">{profile?.username}</div>
                    <div className="badge-wrapper">{getMedal(userLevel)}</div>
                </div>
            </div>

            {/* 统计区域 */}
            {/*<div className="profile-stats">*/}
            {/*    <div className="stat-block">*/}
            {/*        <div className="stat-number">{friends}</div>*/}
            {/*        <div className="stat-label">好友</div>*/}
            {/*    </div>*/}
            {/*    <div className="stat-block">*/}
            {/*        <div className="stat-number">{followers}</div>*/}
            {/*        <div className="stat-label">关注</div>*/}
            {/*    </div>*/}
            {/*    <div className="stat-block">*/}
            {/*        <div className="stat-number">{fans}</div>*/}
            {/*        <div className="stat-label">粉丝</div>*/}
            {/*    </div>*/}
            {/*</div>*/}

            {/* 功能区域 */}
            <div className="card-section">
                {menuList.map((item, index) => (
                    <div className="card-item" key={index} onClick={item.onClick}>
                        <div className="card-icon">{item.icon}</div>
                        <div className="card-text">{item.text}</div>
                        <RightOutlined style={{ color: '#999' }} />
                    </div>
                ))}
            </div>

            {/* 退出登录 */}
            {isLoggedIn && (
                <button className="profile-logout-btn" onClick={handleLogout}>
                    <span className="logout-icon"><LogoutOutlined /></span>
                    <span>退出登录</span>
                </button>
            )}

            {/* 客服弹窗 */}
            <Modal
                title="联系客服"
                open={showModal}
                onCancel={() => setShowModal(false)}
                footer={null}
                centered
                bodyStyle={{ padding: 24 }}
            >
                <div className="contact-options">
                    <div className="contact-item" onClick={() => window.open('https://t.me/your_support_bot', '_blank')}>
                        <div className="contact-icon">💬</div>
                        <div className="contact-text">Telegram 客服</div>
                    </div>
                    <div className="contact-item" onClick={() => (window.location.href = 'mailto:support@example.com')}>
                        <div className="contact-icon">📧</div>
                        <div className="contact-text">邮箱客服</div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default ProfilePage;
