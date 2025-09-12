import { useState } from 'react';
import { Card, Typography, Button, Input, Radio, message, InputNumber, Progress } from 'antd';

const { Paragraph } = Typography;

const packages = [
    { id: 1, name: '进阶套餐', amount: 500, bonusRate: '每天约 0.025% 分红' },
    { id: 2, name: '尊享套餐', amount: 1000, bonusRate: '每天约 0.05% 分红' },
];

const TOTAL_SHARES = 2000;
const SHARE_PRICE = 1000;
const soldShares = 124.5; // 示例，真实应从后端获取

const Join = () => {
    const [selectedId, setSelectedId] = useState(1);
    const [referrer, setReferrer] = useState('');
    const [packageCount, setPackageCount] = useState(1);

    const selectedPackage = packages.find(p => p.id === selectedId)!;
    const totalUsdt = selectedPackage.amount * packageCount;
    const sharesToBuy = totalUsdt / SHARE_PRICE;
    const remainingShares = TOTAL_SHARES - soldShares;

    const handleBuy = () => {
        if (sharesToBuy < 0.5) {
            message.error('最少需购买 0.5 股（等于 500 USDT）');
            return;
        }
        if (sharesToBuy > remainingShares) {
            message.error(`剩余股数不足，当前最多可购买 ${(remainingShares).toFixed(2)} 股`);
            return;
        }

        message.success(`成功购买 ${packageCount} 个「${selectedPackage.name}」，共计 ${totalUsdt} USDT ≈ ${sharesToBuy.toFixed(2)} 股，推荐人：${referrer || '无'}`);
        // 调用后端购买接口...
    };

    return (
        <div style={{ padding: '16px', minHeight: '100vh', paddingBottom: 80 }}>
            {/* 顶部广告图 */}
            <img
                src="/banners/banner3.png"
                alt="广告图"
                style={{
                    width: '100%',
                    height: 140,
                    borderRadius: 8,
                    marginBottom: 16,
                }}
            />

            <Paragraph>
                平台每日从赌场盈利中拿出 <b>40%</b>，按用户持股量平均分红。最少投资 <b>0.5 股</b>（500 USDT）。推荐朋友还可获得奖励。
            </Paragraph>

            <Card title="当前认购进度" style={{ marginTop: 16 }}>
                <Progress
                    percent={parseFloat(((soldShares / TOTAL_SHARES) * 100).toFixed(1))}
                    status="active"
                    format={percent => `${percent}% 已售出 (${soldShares} / ${TOTAL_SHARES} 股)`}
                />
                <div style={{ marginTop: 8, color: '#888' }}>
                    剩余可购买：<b>{remainingShares.toFixed(2)}</b> 股
                </div>
            </Card>

            <Card title="选择投资套餐" style={{ marginTop: 16 }}>
                <Radio.Group
                    value={selectedId}
                    onChange={e => setSelectedId(e.target.value)}
                    style={{ width: '100%' }}
                >
                    {packages.map(pkg => (
                        <Card
                            key={pkg.id}
                            style={{
                                marginBottom: 12,
                                borderRadius: 8,
                            }}
                            bodyStyle={{ padding: 12 }}
                            hoverable
                            onClick={() => setSelectedId(pkg.id)}
                        >
                            <Radio value={pkg.id}>
                                <div>
                                    <b>{pkg.name}</b> - 投资金额：${pkg.amount} USDT / 套
                                    <div style={{ fontSize: 12, color: '#888' }}>{pkg.bonusRate}</div>
                                </div>
                            </Radio>
                        </Card>
                    ))}
                </Radio.Group>

                <div style={{ marginTop: 12 }}>
                    <InputNumber
                        min={1}
                        step={1}
                        value={packageCount}
                        onChange={v => setPackageCount(v || 1)}
                        addonAfter="套"
                        style={{ width: '100%' }}
                    />
                </div>

                <div style={{ marginTop: 8, color: '#888' }}>
                    共计投资：<b>{totalUsdt}</b> USDT ≈ <b>{sharesToBuy.toFixed(2)}</b> 股
                </div>
            </Card>

            <Card title="填写推荐人（可选）" style={{ marginTop: 16 }}>
                <Input
                    placeholder="请输入推荐人 ID（选填）"
                    value={referrer}
                    onChange={e => setReferrer(e.target.value)}
                />
            </Card>

            <div style={{ marginTop: 24, textAlign: 'center' }}>
                <Button type="primary" size="large" onClick={handleBuy}>
                    💰 立即投资
                </Button>
            </div>
        </div>
    );
};

export default Join;
