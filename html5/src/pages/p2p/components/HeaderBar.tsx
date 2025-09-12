// src/pages/P2P/components/HeaderBar.tsx
import React from 'react';
import { Button, Grid, Segmented, Select, Tooltip } from 'antd';
import { FilterOutlined, LogoutOutlined, MoreOutlined, ReloadOutlined } from '@ant-design/icons';
import type { FiatItem, View } from '../types';

const { useBreakpoint } = Grid;

type Props = {
    fiat: FiatItem['code'];
    setFiat: (v: FiatItem['code']) => void;
    FIATS: readonly FiatItem[];
    isBuy: boolean;
    setType: (t: 'buy' | 'sell') => void;
    onExit: () => void;
    onRefresh: () => void;
    view: View;
    setView: (v: View) => void;
};

const HeaderBar: React.FC<Props> = ({ fiat, setFiat, FIATS, isBuy, setType, onExit, onRefresh, view, setView }) => {
    const screens = useBreakpoint();
    const isNarrow = screens.xs || (typeof window !== 'undefined' && window.innerWidth < 520);

    const rowStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 12, margin: '12px 16px 8px' };
    const subRow: React.CSSProperties = { display: 'grid', gridTemplateColumns: isNarrow ? '1fr' : '1fr 1fr', alignItems: 'center', gap: 12, margin: '0 16px 8px' };
    const capsule: React.CSSProperties = { background: '#1b1b1b', border: '1px solid #2a2a2a', borderRadius: 12, padding: 6, display: 'inline-block' };
    const iconBtn = (danger?: boolean): React.CSSProperties => ({ background: danger ? '#2a1d1d' : '#1f1f1f', border: `1px solid ${danger ? '#3a2a2a' : '#2b2b2b'}`, color: '#e6e6e6', borderRadius: 10 });

    return (
        <>
            <div style={rowStyle}>
                <div>
                    <Select
                        value={fiat}
                        onChange={(v) => setFiat(v as FiatItem['code'])}
                        options={FIATS.map(f => ({
                            label: (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <span style={{ fontSize: 18 }}>{f.code === 'CNY' ? '🇨🇳' : f.code === 'USD' ? '🇺🇸' : f.code === 'SGD' ? '🇸🇬' : f.code === 'MYR' ? '🇲🇾' : f.code === 'HKD' ? '🇭🇰' : '🏳️'}</span>
                                    <span style={{ fontWeight: 600 }}>{f.code}</span>
                                </div>
                            ),
                            value: f.code
                        }))}
                        bordered={false}
                        dropdownMatchSelectWidth={220}
                        style={{ background: '#1f1f1f', borderRadius: 12, paddingInline: 8, border: '1px solid #2b2b2b', color: '#e6e6e6', height: 36 }}
                    />
                </div>

                <div style={{ display: 'inline-flex', gap: 8 }}>
                    <Tooltip title="刷新"><Button style={iconBtn()} icon={<ReloadOutlined />} onClick={onRefresh} /></Tooltip>
                    <Tooltip title="筛选"><Button style={iconBtn()} icon={<FilterOutlined />} /></Tooltip>
                    <Tooltip title="更多"><Button style={iconBtn()} icon={<MoreOutlined />} /></Tooltip>
                    <Tooltip title="返回钱包"><Button style={iconBtn(true)} icon={<LogoutOutlined />} onClick={onExit} /></Tooltip>
                </div>
            </div>

            <div style={subRow}>
                <div style={capsule}>
                    <Segmented
                        value={view}
                        onChange={(v) => setView(v as View)}
                        options={[
                            { label: <span style={{ padding: '2px 8px', fontWeight: 700 }}>Market</span>, value: 'market' },
                            { label: <span style={{ padding: '2px 8px', fontWeight: 700 }}>My Orders</span>, value: 'my' },
                            { label: <span style={{ padding: '2px 8px', fontWeight: 700 }}>History</span>, value: 'history' },
                        ]}
                        size="large"
                    />
                </div>

                {!isNarrow && view === 'market' && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <div style={capsule}>
                            <Segmented
                                value={isBuy ? 'buy' : 'sell'}
                                onChange={(v) => setType(v as 'buy' | 'sell')}
                                options={[
                                    { label: <span style={{ padding: '2px 8px', fontWeight: 700 }}>Buy</span>, value: 'buy' },
                                    { label: <span style={{ padding: '2px 8px', fontWeight: 700 }}>Sell</span>, value: 'sell', disabled: true },
                                ]}
                                size="large"
                            />
                        </div>
                    </div>
                )}
            </div>

            {isNarrow && view === 'market' && (
                <div style={{ margin: '0 16px 8px' }}>
                    <div style={capsule}>
                        <Segmented
                            value={isBuy ? 'buy' : 'sell'}
                            onChange={(v) => setType(v as 'buy' | 'sell')}
                            options={[
                                { label: <span style={{ padding: '2px 8px', fontWeight: 700 }}>Buy</span>, value: 'buy' },
                                { label: <span style={{ padding: '2px 8px', fontWeight: 700 }}>Sell</span>, value: 'sell', disabled: true },
                            ]}
                            size="large"
                        />
                    </div>
                </div>
            )}
        </>
    );
};

export default HeaderBar;
