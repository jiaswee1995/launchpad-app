import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './index.css';

type NoticeItem = {
    id: number;
    title: string;
    description: string;
    date: string;
    cover?: string;
    fullContent?: string;
    isNew?: boolean;
};

const dummyNotices: NoticeItem[] = [
    {
        id: 3,
        title: 'P2P功能正式上线',
        description: '支持买卖USDT，安全便捷，零手续费限时开放。',
        date: '2025-08-05',
        cover: '/notice/p2p.webp',
        fullContent: `我们隆重推出全新 P2P 场外交易功能，支持用户自由买卖 USDT。

功能亮点：
- 支持买入/卖出双向挂单
- 支持多种支付方式（银行转账、支付宝、微信等）
- 实时订单撮合，平台担保交易安全
- 限时活动期间 0 手续费，抢占市场先机！

前往“钱包 > P2P交易”立即体验！`,
        isNew: true,
    },
    {
        id: 1,
        title: '赚取平台分红',
        description: '最低0.5股（500 USDT）参与，每日返利高达40%。',
        date: '2025-08-01',
        cover: '/notice/bonus.webp',
        fullContent: `平台每日从赌场盈利中拿出 40% 平均分红，参与门槛低，仅需最低 0.5 股（500 USDT）。推荐好友还有更多奖励，邀请越多分红越高。现在加入，即享每日被动收益机会！`,
        isNew: true,
    },
    {
        id: 2,
        title: '系统维护通知',
        description: '2025年8月10日凌晨系统维护，届时将无法访问。',
        date: '2025-07-30',
        cover: '/notice/maintain.jpg',
        fullContent: `为了提升服务质量，我们将在 2025 年 8 月 10 日凌晨 2 点 - 4 点进行系统升级维护，期间将暂停访问。请各位用户提前做好安排，感谢理解支持。`,
    },
];

const Notice: React.FC = () => {
    const [notices, setNotices] = useState<NoticeItem[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        setNotices(dummyNotices);
    }, []);

    const handleClick = (notice: NoticeItem) => {
        navigate(`/notice/${notice.id}`, { state: { notice } });
    };

    return (
        <div className="notice-page">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
            >
                <div className="notice-list">
                    {notices.map((notice) => (
                        <div key={notice.id} className="notice-card" onClick={() => handleClick(notice)}>
                            {notice.isNew && <div className="new-badge">最新</div>}
                            <div className="notice-img">
                                <img src={notice.cover} alt="cover" />
                            </div>
                            <div className="notice-overlay">
                                <div className="notice-title">{notice.title}</div>
                                <div className="notice-desc">{notice.description}</div>
                                <div className="notice-date">{notice.date}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

export default Notice;
