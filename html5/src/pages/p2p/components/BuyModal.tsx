// src/pages/P2P/components/BuyModal.tsx
import React from 'react';
import { Button, Divider, InputNumber, Modal, Segmented, Space, Steps, Typography } from 'antd';
import { SafetyCertificateOutlined } from '@ant-design/icons';
import { honor, renderAvatar, renderIcon, renderOfficialTag } from '../utils';

const { Text } = Typography;

type Props = {
    open: boolean;
    onClose: () => void;
    merchant: any | null;
    buyStep: number;
    setBuyStep: (n: number) => void;
    usdt: number | null;
    setUsdt: (n: number | null) => void;
    payMethod: string | null;
    setPayMethod: (s: string | null) => void;
    placing: boolean;
    onPlace: () => void;

    // 展示/换算
    fiatSymbol: string;
    pricePerUsdtFiat: number;
    minLimitUsdt: number;
    maxLimitUsdt: number; // 0 = 无上限
    stock: number;
    fiatAmount: number;
};

const BuyModal: React.FC<Props> = ({
                                       open, onClose, merchant, buyStep, setBuyStep, usdt, setUsdt, payMethod, setPayMethod, placing, onPlace,
                                       fiatSymbol, pricePerUsdtFiat, minLimitUsdt, maxLimitUsdt, stock, fiatAmount
                                   }) => {
    const methods: string[] = merchant?.ewt_payment_enabled ?? [];
    const step1Ok = (usdt ?? 0) >= minLimitUsdt && (maxLimitUsdt === 0 || (usdt ?? 0) <= maxLimitUsdt) && (usdt ?? 0) > 0 && (usdt ?? 0) <= stock;

    return (
        <Modal open={open} onCancel={onClose} footer={null} width={520} centered destroyOnClose
               styles={{ content: { background: '#1c1c1c', border: '1px solid #2a2a2a', borderRadius: 16 } } as any}>
            {merchant && (
                <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                        {renderAvatar(merchant.username, merchant.avatar)}
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Text strong style={{ color: '#fff' }}>{merchant?.username}</Text>
                                {renderOfficialTag(!!merchant?.is_official)}
                                {honor(merchant) && <span style={{ marginLeft: 6, color: '#90caf9', background: '#203040', border: '1px solid #2a4a70', borderRadius: 8, padding: '2px 6px', fontSize: 12 }}><SafetyCertificateOutlined style={{ marginRight: 4 }} />名誉商户</span>}
                            </div>
                            <div style={{ color: '#9a9a9a', fontSize: 12 }}>
                                价格 {fiatSymbol}{pricePerUsdtFiat.toFixed(2)} / USDT · 库存 {stock} USDT
                            </div>
                        </div>
                    </div>

                    <Steps size="small" current={buyStep} items={[{ title: '数量' }, { title: '支付方式' }]} />

                    {buyStep === 0 && (
                        <div style={{ marginTop: 16 }}>
                            <Text style={{ color: '#bdbdbd' }}>购买数量（USDT）</Text>
                            <InputNumber value={usdt as any} onChange={(v) => setUsdt(typeof v === 'number' ? v : null)} min={0} precision={2} placeholder="输入 USDT 数量" style={{ width: '100%', marginTop: 8 }} />
                            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                                {[10, 50, 100, 200].map(n => (<Button key={n} onClick={() => setUsdt(+n)}>{n}</Button>))}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, color: '#cfcfcf' }}>
                                <span>按现价换算</span><b>≈ {fiatSymbol} {fiatAmount.toLocaleString()}</b>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, color: '#cfcfcf' }}>
                                <span>单笔限额</span>
                                <span style={{ textAlign: 'right' }}>
                  {fiatSymbol}{(minLimitUsdt * pricePerUsdtFiat).toFixed(2)} - {maxLimitUsdt === 0 ? <span style={{ fontSize: 16 }}>∞</span> : `${fiatSymbol}${(maxLimitUsdt * pricePerUsdtFiat).toFixed(2)}`}
                                    <div style={{ color: '#9a9a9a', fontSize: 12 }}>
                    ({minLimitUsdt} USDT - {maxLimitUsdt === 0 ? '∞' : `${maxLimitUsdt} USDT`})
                  </div>
                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, color: '#cfcfcf' }}>
                                <span>可购上限</span><span>{stock} USDT</span>
                            </div>

                            {!step1Ok && usdt !== null && (
                                <div style={{ marginTop: 8, color: '#ffbb88' }}>数量需满足：① USDT 数量在限额范围内 ② 不超过库存</div>
                            )}

                            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                                <Button block onClick={onClose}>取消</Button>
                                <Button type="primary" block disabled={!step1Ok} onClick={() => setBuyStep(1)}>下一步</Button>
                            </div>
                        </div>
                    )}

                    {buyStep === 1 && (
                        <div style={{ marginTop: 16 }}>
                            <Text style={{ color: '#bdbdbd' }}>选择支付方式</Text>
                            <div style={{ marginTop: 12 }}>
                                <Segmented
                                    value={payMethod as any}
                                    onChange={(v) => setPayMethod(v as string)}
                                    options={(methods || []).map(m => ({ label: <Space size={6}>{renderIcon(m)}<span>{m}</span></Space>, value: m }))}
                                />
                            </div>

                            <Divider style={{ borderColor: '#333' }} />

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                <div><span>数量</span><b style={{ float: 'right' }}>{usdt} USDT</b></div>
                                <div><span>按现价换算</span><b style={{ float: 'right' }}>{fiatSymbol} {fiatAmount.toLocaleString()}</b></div>
                                <div style={{ gridColumn: '1 / -1' }}><span>支付方式</span><b style={{ float: 'right' }}>{payMethod || '-'}</b></div>
                            </div>

                            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                                <Button block onClick={() => setBuyStep(0)}>上一步</Button>
                                <Button type="primary" block loading={placing} onClick={onPlace} disabled={!payMethod}>确认下单</Button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </Modal>
    );
};

export default BuyModal;
