import React from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {HomeOutlined, UserOutlined, WalletOutlined, NotificationOutlined} from '@ant-design/icons';
import './index.css';

const menu = [
    {key: '/', icon: <HomeOutlined/>, label: '首页'},
    {key: '/wallet', icon: <WalletOutlined/>, label: '钱包'},
    // {key: '/join', icon: <PayCircleOutlined />, label: '加入'},
    // {
    //     key: '/chat',
    //     icon: <MessageOutlined />,
    //     label: '聊天',
    //     showBadge: true, // ✅ 自定义字段（用于显示小红点）
    // },
    {key: '/notice', icon: <NotificationOutlined />, label: '通知'},
    {key: '/profile', icon: <UserOutlined/>, label: '我的'},
];

const FooterMenu: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <div className="footer-menu">
            {menu.map((item: any) => {
                const isActive = location.pathname === item.key;
                return (
                    <div
                        key={item.key}
                        className={`menu-item ${isActive ? 'active' : ''}`}
                        onClick={() => navigate(item.key)}
                    >
                        <div className="icon-wrapper">
                            {item.icon}
                            {item.showBadge && <span className="dot-badge" />}
                        </div>
                        <span>{item.label}</span>
                    </div>
                );
            })}
        </div>
    );
};

export default FooterMenu;
