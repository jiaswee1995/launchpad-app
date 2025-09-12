import React, { useEffect, useState } from 'react';
import './index.css';
import {useNavigate} from "react-router-dom";
import {getAccessToken} from "../../hooks/auth";

interface ChatItem {
    id: string;
    avatar: string;
    name: string;
    message: string;
    unreadCount: number;
    timestamp: string;
}

const mockData: ChatItem[] = [
    {
        id: '1',
        avatar: '/avatar/avatar1.jpeg',
        name: '收代理收🐉',
        message: 'Hi. I have placed an order for you.',
        unreadCount: 15,
        timestamp: '14h',
    },
    {
        id: '2',
        avatar: '/avatar/avatar2.webp',
        name: '雷 Lek 💜',
        message: 'Your intimacy level has increased.',
        unreadCount: 3,
        timestamp: '1d',
    },
    {
        id: '3',
        avatar: '/avatar/avatar3.webp',
        name: '暖阳🌞 新主播',
        message: '感谢有你 🙏 八月加油！',
        unreadCount: 4,
        timestamp: '4d',
    },
    {
        id: '4',
        avatar: '/avatar/avatar4.jpeg',
        name: '奶糖糖🍬 小狮几🦁',
        message: '7月嗨嗨哈结束啦~感谢大家陪伴支持！',
        unreadCount: 1,
        timestamp: '5d',
    },
];

const Chat: React.FC = () => {
    const navigate = useNavigate();
    const isLoggedIn = !!getAccessToken();
    const [chatList, setChatList] = useState<ChatItem[]>([]);

    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/login', { replace: true });
        }
    }, [isLoggedIn, navigate]);

    useEffect(() => {
        setTimeout(() => setChatList(mockData), 300);
    }, []);

    return (
        <div className="chat-page">
            <div className="chat-header">Messages</div>
            <div className="chat-list">
                {chatList.map((chat) => (
                    <div className="chat-item" key={chat.id}>
                        <img className="chat-avatar" src={chat.avatar} alt="avatar" />
                        <div className="chat-content">
                            <div className="chat-title">
                                <span className="chat-name">{chat.name}</span>
                                <div className="chat-time-badge">
                                    <span className="chat-time">{chat.timestamp}</span>
                                    {chat.unreadCount > 0 && (
                                        <span className="chat-badge">
                                          {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="chat-message">{chat.message}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Chat;
