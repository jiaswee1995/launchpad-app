// src/pages/P2P/components/OrderCard.tsx
import React from 'react';
import { Badge, Button, Card, Col, Popconfirm, Row } from 'antd';
import { ClockCircleOutlined, CloseCircleOutlined, CopyOutlined, InfoCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import type { Order, OrderStatus } from '../types';
import { renderAvatar } from '../utils';

type Props = {
    order: Order;
    fx: number;
    fiatSymbol: string;
    onContinuePay: (o: Order) => void;
    onCancel: (o: Order) => void;
    onCopy: (txt?: string, label?: string) => void;
};

const StatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
    const map: Record<OrderStatus, { color: string; icon: React.ReactNode; text: string }> = {
        unpaid: { color: '#faad14', icon: <ClockCircleOutlined />, text: '待付款' },
        paid: { color: '#1890ff', icon: <InfoCircleOutlined />, text: '待放币' },
        completed: { color: '#52c41a', icon: <CheckCircleOutlined />, text: '已完成' },
        cancelled: { color: '#666', icon: <CloseCircleOutlined />, text: '已取消' },
        expired: { color: '#a61d24', icon: <CloseCircleOutlined />, text: '已超时' },
    };
    const it = map[status];
    return <Badge color={it.color} text={<span style={{ color: '#ddd' }}>{it.icon} {it.text}</span>} />;
};

const OrderCard: React.FC<Props> = ({ order: o, fx, fiatSymbol, onContinuePay, onCancel, onCopy }) => {
    const priceFiat = (o.priceCny * fx).toFixed(2);
    return (
        <Card key={o.id} style={{ borderRadius: 16, margin: '0 16px 16px', background: '#1e1e1e', border: '1px solid #333' }} bodyStyle={{ padding: 16 }}>
            <Row justify="space-between" align="middle" style={{ borderBottom: '1px dashed #444', paddingBottom: 8 }}>
                <Col style={{ display: 'flex', alignItems: 'center' }}>
                    {renderAvatar(o.username)}
                    <div style={{ marginLeft: 8 }}>
                        <div style={{ fontWeight: 600, fontSize: 16 }}>{o.username}</div>
                        <div style={{ color: '#9a9a9a', fontSize: 12 }}>
                            {new Date(o.createdAt).toLocaleString()} · {o.side === 'buy' ? '买入' : '卖出'}
                        </div>
                    </div>
                </Col>
                <Col><StatusBadge status={o.status} /></Col>
            </Row>

            <Row style={{ marginTop: 12, borderBottom: '1px dashed #444', paddingBottom: 8 }}>
                <Col xs={8}><div style={{ color: '#888', fontSize: 12 }}>Price</div><div style={{ fontWeight: 600 }}>{fiatSymbol} {priceFiat}</div></Col>
                <Col xs={8}><div style={{ color: '#888', fontSize: 12 }}>Quantity</div><div>{o.amountUsdt} USDT</div></Col>
                <Col xs={8}><div style={{ color: '#888', fontSize: 12 }}>Payment</div><div>{o.payMethod}</div></Col>
            </Row>

            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                {o.status === 'unpaid' && (
                    <>
                        <Button type="primary" onClick={() => onContinuePay(o)}>继续付款</Button>
                        <Popconfirm title="确认取消该订单？" onConfirm={() => onCancel(o)}><Button danger>取消订单</Button></Popconfirm>
                    </>
                )}
                {o.status === 'paid' && <Button type="primary" ghost>已付款，待放币</Button>}
                {o.status === 'completed' && <Button>查看详情</Button>}
                {(o.status === 'cancelled' || o.status === 'expired') && <Button>再次购买</Button>}
                <Button>申诉</Button>
                <Button icon={<CopyOutlined />} onClick={() => onCopy(o.orderNo, '订单号已复制')}>复制订单号</Button>
            </div>
        </Card>
    );
};

export default OrderCard;
