// src/pages/P2P/components/PayModal.tsx
import React from 'react';
import { Button, Divider, Modal, Tooltip } from 'antd';
import { CopyOutlined } from '@ant-design/icons';
import { QRCodeCanvas } from 'qrcode.react';
import type { PaymentInfo } from '../types';

type Props = {
    open: boolean;
    onClose: () => void;
    payment: PaymentInfo | null;
    remainSec: number;
    fiatSymbol: string;
    isCompact: boolean;
    modalWidth: number | string;
    qrSize: number;
    fmt: (s: number) => string;
    onCopy: (txt?: string, label?: string) => void;
    onPaid: () => void;
};

const PayModal: React.FC<Props> = ({ open, onClose, payment, remainSec, fiatSymbol, isCompact, modalWidth, qrSize, fmt, onCopy, onPaid }) => {
    return (
        <Modal open={open} onCancel={onClose} footer={null} width={modalWidth} centered destroyOnClose
               bodyStyle={{ padding: isCompact ? 12 : 16 }}
               styles={{ mask: { backdropFilter: 'blur(2px)' }, content: { borderRadius: isCompact ? 12 : 16, background: '#1c1c1c', border: '1px solid #2a2a2a' }, body: { maxHeight: isCompact ? '70vh' : '65vh', overflowY: 'auto' } } as any}>
            {payment && (
                <div style={{ color: '#eaeaea' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <div style={{ fontSize: isCompact ? 16 : 18, fontWeight: 700 }}>请在 15 分钟内完成付款</div>
                        <div style={{ background: remainSec > 0 ? '#2f3136' : '#3a2a2a', border: '1px solid #444', borderRadius: 10, padding: isCompact ? '4px 8px' : '6px 10px', fontWeight: 700, fontSize: isCompact ? 12 : 14 }} aria-live="polite">
                            {remainSec > 0 ? `剩余 ${fmt(remainSec)}` : '已超时'}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: isCompact ? '1fr' : '1fr 1fr', gap: 12, background: '#181818', border: '1px solid #2c2c2c', borderRadius: 12, padding: isCompact ? 10 : 12, marginBottom: 12 }}>
                        <div>
                            <div style={{ color: '#9a9a9a', fontSize: 12 }}>订单号</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <b style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' }}>{payment.orderNo}</b>
                                <Tooltip title="复制订单号"><Button size={isCompact ? 'small' : 'middle'} icon={<CopyOutlined />} onClick={() => onCopy(payment.orderNo, '订单号已复制')} /></Tooltip>
                            </div>
                        </div>
                        <div>
                            <div style={{ color: '#9a9a9a', fontSize: 12 }}>需支付金额</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <b style={{ fontSize: isCompact ? 15 : 16 }}>{fiatSymbol} {payment.amountFiat.toLocaleString()}</b>
                                <Tooltip title="复制金额"><Button size={isCompact ? 'small' : 'middle'} icon={<CopyOutlined />} onClick={() => onCopy(`${fiatSymbol}${payment.amountFiat}`, '金额已复制')} /></Tooltip>
                            </div>
                            <div style={{ color: '#8a8a8a', fontSize: 12, marginTop: 2 }}>≈ {payment.amountUsdt} USDT</div>
                        </div>
                    </div>

                    <div style={{ background: '#181818', border: '1px solid #2c2c2c', borderRadius: 12, padding: isCompact ? 10 : 12, marginBottom: 12 }}>
                        <div style={{ fontWeight: 600, marginBottom: 10 }}>收款信息（{payment.method}）</div>

                        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: payment.qrContent ? (isCompact ? '1fr' : '1.1fr 0.9fr') : '1fr' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: isCompact ? '1fr' : '1fr 1fr', gap: 12 }}>
                                <div>
                                    <div style={{ color: '#9a9a9a', fontSize: 12 }}>收款人</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                        <b>{payment.payeeName}</b>
                                        <Tooltip title="复制收款人"><Button size={isCompact ? 'small' : 'middle'} icon={<CopyOutlined />} onClick={() => onCopy(payment.payeeName, '收款人已复制')} /></Tooltip>
                                    </div>
                                </div>

                                {payment.bankName && (
                                    <div>
                                        <div style={{ color: '#9a9a9a', fontSize: 12 }}>银行</div>
                                        <div><b>{payment.bankName}</b></div>
                                    </div>
                                )}

                                {payment.accountNo && (
                                    <div>
                                        <div style={{ color: '#9a9a9a', fontSize: 12 }}>收款账号</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                            <b style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' }}>{payment.accountNo}</b>
                                            <Tooltip title="复制账号"><Button size={isCompact ? 'small' : 'middle'} icon={<CopyOutlined />} onClick={() => onCopy(payment.accountNo, '账号已复制')} /></Tooltip>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <div style={{ color: '#9a9a9a', fontSize: 12 }}>备注/附言</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                        <b style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' }}>{payment.orderNo}</b>
                                        <Tooltip title="复制备注"><Button size={isCompact ? 'small' : 'middle'} icon={<CopyOutlined />} onClick={() => onCopy(payment.orderNo, '备注已复制')} /></Tooltip>
                                    </div>
                                </div>
                            </div>

                            {payment.qrContent && (
                                <div style={{ background: '#111', border: '1px dashed #333', borderRadius: 12, padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8 }}>
                                    <QRCodeCanvas value={payment.qrContent} size={qrSize} includeMargin />
                                    {!isCompact && (<div style={{ fontSize: 12, color: '#9a9a9a', textAlign: 'center' }}>使用 {payment.method} 扫码付款</div>)}
                                </div>
                            )}
                        </div>
                    </div>

                    <Divider style={{ borderColor: '#333', margin: isCompact ? '10px 0' : '12px 0' }} />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, position: isCompact ? 'sticky' as any : 'static', bottom: 0, background: isCompact ? '#1c1c1c' : 'transparent', paddingTop: isCompact ? 8 : 0 }}>
                        <Button block onClick={onClose}>稍后支付</Button>
                        <Button type="primary" block disabled={remainSec <= 0} onClick={onPaid}>我已付款</Button>
                    </div>
                </div>
            )}
        </Modal>
    );
};

export default PayModal;
