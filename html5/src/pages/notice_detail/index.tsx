// src/pages/NoticeDetail/index.tsx
import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import './index.css';

const NoticeDetail: React.FC = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const { id } = useParams();
console.log(id)
    const notice = state?.notice;

    if (!notice) {
        return (
            <div className="notice-detail">
                <p style={{ color: '#aaa' }}>未找到公告内容。</p>
                <button onClick={() => navigate(-1)} className="back-btn">返回</button>
            </div>
        );
    }

    return (
        <div className="notice-detail">
            <div className="back-bar" onClick={() => navigate(-1)}>
                <span className="back-icon">←</span>
                <span>返回</span>
            </div>

            <h2>{notice.title}</h2>
            <div className="notice-date">{notice.date}</div>
            {notice.cover && <img src={notice.cover} alt="cover" className="detail-cover" />}
            <div className="notice-full">{notice.fullContent}</div>
        </div>
    );
};

export default NoticeDetail;
