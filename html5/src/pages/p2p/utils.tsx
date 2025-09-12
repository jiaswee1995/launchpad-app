// src/pages/P2P/utils.ts
import { Avatar, Tag } from 'antd';
import { BankOutlined, AlipayCircleOutlined, WechatOutlined } from '@ant-design/icons';

export const toNum = (v: any) => {
	const n = parseFloat(String(v ?? '0'));
	return Number.isFinite(n) ? n : 0;
};

export const honor = (m: any) => !!(m?.is_honor || m?.honor || m?.reputable || m?.isReputable);

export const renderAvatar = (username: string, avatarUrl?: string) => {
	if (avatarUrl) return <Avatar src={avatarUrl} size={36} style={{ boxShadow: '0 0 0 2px #2a2a2a inset' }} />;
	const first = (username || '?').trim().charAt(0).toUpperCase() || '?';
	return <Avatar size={36} style={{ background: '#2a2a2a', color: '#e6f7ff', fontWeight: 700 }}>{first}</Avatar>;
};

export const renderOfficialTag = (isOfficial: boolean) =>
	!isOfficial ? null : (
		<Tag color="gold" style={{ marginLeft: 8, fontSize: 10, borderRadius: 6, padding: '0 6px', display: 'inline-flex', alignItems: 'center' }}>
<span style={{ marginRight: 4, fontSize: 12 }}>👑</span> 官方
</Tag>
);

export const renderIcon = (method: string) => {
	const m = (method || '').toLowerCase();
	if (m.includes('bank') || m.includes('银行卡')) return <BankOutlined />;
	if (m.includes('支付宝')) return <AlipayCircleOutlined />;
	if (m.includes('微信')) return <WechatOutlined />;
	return <span>💲</span>;
};
