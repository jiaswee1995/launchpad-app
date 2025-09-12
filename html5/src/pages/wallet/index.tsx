import React, {useEffect, useState} from 'react';
import {
    Button,
    Card,
    Carousel,
    Col,
    Empty,
    Input,
    InputNumber,
    List,
    message,
    Modal,
    Row,
    Space,
    Spin,
    Steps,
    Typography
} from 'antd';
import {
    DownloadOutlined,
    ThunderboltOutlined,
    UploadOutlined,
    SwapOutlined,
    DollarOutlined
} from '@ant-design/icons';
import {QRCodeCanvas} from 'qrcode.react';
import './index.css';
import {useNavigate} from 'react-router-dom';
import {getAccessToken} from '../../hooks/auth';
import {motion} from 'framer-motion';
import CountUp from 'react-countup';
import {balance, get_address, confirm_topup, cancel_topup} from '../../repo/wallet';
import {game_deposit, game_withdraw} from '../../repo/game';

const {Text} = Typography;
const {Step} = Steps;

// -------------------- 常量 --------------------
const records: any[] = [];

const bannerImages = [
    '/banners/wallet-banner1.webp',
    '/banners/banner2.png',
];

type Network = 'eth' | 'trx';

// -------------------- 组件 --------------------
const Wallet: React.FC = () => {
    const navigate = useNavigate();
    const isLoggedIn = !!getAccessToken();

    const [balances, setBalances] = useState<Record<string, string>>({
        platform: '-',
        evo: '-',
        sexy: '-',
    });

    // 充值流程
    const [showRechargeModal, setShowRechargeModal] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [rechargeModalKey, setRechargeModalKey] = useState(0);
    const [rechargeAmount, setRechargeAmount] = useState<string>('');
    const [rechargeAmountFromApi, setRechargeAmountFromApi] = useState<string>('');
    const [showExistingTopupModal, setShowExistingTopupModal] = useState(false);
    const [existingTopup, setExistingTopup] = useState<{
        amount: string;
        addr: string;
        expired_at: number | null;
    }>({ amount: '', addr: '', expired_at: null });


    // 选择的网络（仅用于拉取地址/显示标题，不再控制弹窗可见性）
    const [selectedNetwork, setSelectedNetwork] = useState<Network | null>(null);

    // “地址弹窗”独立可见性
    const [showAddressModal, setShowAddressModal] = useState(false);

    // 地址 & 倒计时
    const [depositAddress, setDepositAddress] = useState('');
    const [expiredAt, setExpiredAt] = useState<number | null>(null);
    const [countdown, setCountdown] = useState<string>('');

    // 全局 loading 蒙层
    const [loadingScreen, setLoadingScreen] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');

    // 游戏转账
    const [gameTransferModal, setGameTransferModal] = useState<{
        visible: boolean;
        gameName: string;
        type: 'deposit' | 'withdraw';
    }>({
        visible: false,
        gameName: '',
        type: 'deposit',
    });
    const [transferAmount, setTransferAmount] = useState('');
    const presetAmounts = ['10', '50', '100', '500'];

    const gameWallets = [
        {key: 'evo', name: 'Evo Gaming'},
        {key: 'sexy', name: 'Sexy'},
    ];

    // 放到组件内部
    const resetRechargeOnly = () => {
        setCurrentStep(0);
        setRechargeAmount('');
        setSelectedNetwork(null);
        setShowRechargeModal(false);
        setRechargeModalKey(k => k + 1);
        // 不动地址弹窗与地址数据，保证二维码可见
    };

    // const resetAll = () => {
    //     setCurrentStep(0);
    //     setRechargeAmount('');
    //     setSelectedNetwork(null);
    //
    //     setDepositAddress('');
    //     setExpiredAt(null);
    //     setCountdown('');
    //
    //     setShowAddressModal(false);
    //     setShowRechargeModal(false);
    //
    //     setRechargeModalKey(k => k + 1);
    //     setLoadingScreen(false);
    //     setLoadingMessage('');
    // };


    // -------------------- 登录校验 --------------------
    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/login', {replace: true});
        }
    }, [isLoggedIn, navigate]);

    // -------------------- 余额 --------------------
    useEffect(() => {
        fetchBalance();
    }, []);

    const fetchBalance = async () => {
        const res: any = await balance({});
        if (res?.code === 0) {
            const keys = ['platform', 'evo', 'sexy'];
            const updated: Record<string, string> = {};
            keys.forEach((key) => {
                const val = res.data?.[key];
                updated[key] = val != null ? String(val) : '-';
            });
            setBalances((prev) => ({...prev, ...updated}));
        } else {
            message.error('获取余额失败');
        }
    };

    // -------------------- 充值流程逻辑 --------------------
    const handleRechargeStep = () => {
        if (!rechargeAmount) {
            message.error('请输入充值金额');
            return;
        }
        setCurrentStep(1); // 下一步：选择网络
    };

    // 选择网络（不直接打开地址弹窗，等待地址拿到再打开）
    const handleRechargeClick = (network: Network) => {
        setLoadingMessage('正在打开充值通道...');
        setLoadingScreen(true);
        setTimeout(() => {
            setLoadingScreen(false);
            setSelectedNetwork(network); // 设置网络
            // 等待 useEffect 拉取到地址后再打开 showAddressModal
        }, 1200);
    };

    // 拉取地址（当 selectedNetwork 变化时）
    useEffect(() => {
        const fetchAddress = async () => {
            if (!selectedNetwork) return;
            const res: any = await get_address({
                wallet_code: 'USDT',
                currency_code: selectedNetwork,
                amount: rechargeAmount,
            });
            if (res?.code === 0) {
                const d = res.data || {};
                const { addr, expired_at, amount, is_new } = d;

                setRechargeAmountFromApi(String(amount ?? ''));

                // 旧单存在：仅弹“继续/取消”的自定义弹窗，不直接打开地址
                if (is_new === false) {
                    setExistingTopup({
                        amount: String(amount ?? ''),
                        addr: addr || '',
                        expired_at: expired_at ?? null,
                    });
                    resetRechargeOnly();
                    setShowExistingTopupModal(true);
                    return; // 等用户选择
                }

                // 新单：直接显示接口返回的数据
                setDepositAddress(addr || '');
                setExpiredAt(expired_at || null);

                setShowRechargeModal(false);
                setShowAddressModal(true);

                resetRechargeOnly();
            } else {
                message.error('获取充值地址失败');
                setDepositAddress('');
                setExpiredAt(null);
                setShowAddressModal(false);
                setSelectedNetwork(null);
            }
        };
        fetchAddress();
    }, [selectedNetwork, rechargeAmount]);


    // 倒计时
    useEffect(() => {
        if (!expiredAt) return;
        const timer = setInterval(() => {
            const now = Math.floor(Date.now() / 1000);
            const diff = expiredAt - now;
            if (diff <= 0) {
                setCountdown('已过期');
                clearInterval(timer);
            } else {
                const m = Math.floor(diff / 60).toString().padStart(2, '0');
                const s = (diff % 60).toString().padStart(2, '0');
                setCountdown(`${m}:${s}`);
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [expiredAt]);

    // 关闭充值流程（清理所有相关状态）
    const closeRecharge = () => {
        setCurrentStep(0);
        setRechargeAmount('');
        setSelectedNetwork(null);
        setDepositAddress('');
        setExpiredAt(null);
        setCountdown('');
        setShowAddressModal(false);
        setShowRechargeModal(false);
        setRechargeModalKey((k) => k + 1); // 下次打开作为新组件渲染
    };

    // -------------------- 提现/转账 --------------------
    const handleWithdraw = () => message.info('跳转到提现页面');
    const handleGameDeposit = (game: string) => {
        setTransferAmount('');
        setGameTransferModal({visible: true, gameName: game, type: 'deposit'});
    };
    const handleGameWithdraw = (game: string) => {
        setTransferAmount('');
        setGameTransferModal({visible: true, gameName: game, type: 'withdraw'});
    };

    const handleConfirmTransfer = async () => {
        let res: any;
        if (gameTransferModal.type === 'deposit') {
            res = await game_deposit(gameTransferModal.gameName, {amount: transferAmount});
        } else {
            res = await game_withdraw(gameTransferModal.gameName, {amount: transferAmount});
        }
        if (res?.code === 0) {
            message.success(
                `${gameTransferModal.type === 'deposit' ? '加钱' : '提现'}成功：${transferAmount} USDT`,
            );
            setGameTransferModal({...gameTransferModal, visible: false});
            fetchBalance();
        } else {
            message.error(
                `${gameTransferModal.type === 'deposit' ? '加钱' : '提现'}失败`,
            );
        }
    };

    return (
        <div style={{padding: '16px', minHeight: '100vh', paddingBottom: 80}}>
            {/* 全屏 Loading */}
            {loadingScreen && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 9999,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        background: 'rgba(0,0,0,0.2)',
                        backdropFilter: 'blur(1px)',
                    }}
                >
                    <Spin size="large" tip={loadingMessage || '加载中...'} />
                </div>
            )}

            {/* Banner */}
            <div style={{marginBottom: 16}}>
                <Carousel autoplay dots>
                    {bannerImages.map((src, index) => (
                        <div key={index}>
                            <img
                                src={src}
                                alt={`banner-${index}`}
                                style={{
                                    width: '100%',
                                    height: 140,
                                    objectFit: 'cover',
                                    borderRadius: 12,
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                                }}
                            />
                        </div>
                    ))}
                </Carousel>
            </div>

            {/* 各游戏钱包 */}
            <Card title="" style={{borderRadius: 16, marginBottom: 16}} bodyStyle={{padding: 12}}>
                <Row gutter={[12, 12]}>
                    {gameWallets.map((game) => (
                        <Col span={12} key={game.key}>
                            <Card size="small" style={{borderRadius: 12}} bodyStyle={{padding: 12}}>
                                <div style={{fontWeight: 500}}>{game.name}</div>
                                <div style={{fontSize: 16, fontWeight: 600, color: '#1677ff'}}>
                                    {!isNaN(parseFloat(balances[game.key])) ? (
                                        <CountUp
                                            start={0}
                                            end={parseFloat(balances[game.key])}
                                            duration={.5}
                                            decimals={2}
                                            separator=","
                                        />
                                    ) : (
                                        balances[game.key]
                                    )}{' '}
                                    USDT
                                </div>
                                <Row gutter={8} style={{marginTop: 8}}>
                                    <Col span={12}>
                                        <Button size="small" block onClick={() => handleGameDeposit(game.key)}>
                                            补充
                                        </Button>
                                    </Col>
                                    <Col span={12}>
                                        <Button size="small" block onClick={() => handleGameWithdraw(game.key)}>
                                            提现
                                        </Button>
                                    </Col>
                                </Row>
                            </Card>
                        </Col>
                    ))}
                </Row>
            </Card>

            {/* 主钱包 & 积分钱包 */}
            <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
                <BalanceCard
                    title="主钱包 (USDT)"
                    value={balances['platform']}
                    unit="USDT"
                    iconColor="#13c2c2"
                    actions={[
                        {label: '充值', icon: <DownloadOutlined/>, onClick: () => setShowRechargeModal(true)},
                        {
                            label: 'P2P交易',
                            icon: <DollarOutlined />,
                            onClick: () => {
                                setShowRechargeModal(false);
                                setLoadingMessage('正在跳转到 P2P 场外充值...');
                                setLoadingScreen(true);
                                setTimeout(() => {
                                    setLoadingScreen(false);
                                    window.location.href = '/p2p';
                                }, 1500);
                            }
                        },
                        {label: '提现', icon: <UploadOutlined/>, onClick: handleWithdraw},
                        {label: '用户转账', icon: <SwapOutlined/>, onClick: handleWithdraw, disabled: true},
                    ]}
                />

                <BalanceCard
                    title="积分钱包"
                    value={0}
                    unit="分"
                    iconColor="#f59e0b"
                    actions={[
                        {label: '去赚积分', icon: <ThunderboltOutlined/>, onClick: () => message.info('去赚积分')},
                    ]}
                />
            </div>

            {/* 积分记录 */}
            <Card title={<span style={{fontWeight: 600}}>📄 积分记录</span>} style={{borderRadius: 16, marginTop: 24}}
                  bodyStyle={{padding: 0}}>
                {records.length === 0 ? (
                    <div style={{padding: '40px 0', textAlign: 'center'}}>
                        <Empty description="暂无记录"/>
                    </div>
                ) : (
                    <List
                        itemLayout="horizontal"
                        dataSource={records}
                        renderItem={(item: any) => (
                            <List.Item style={{padding: '14px 20px'}}>
                                <List.Item.Meta
                                    title={<span style={{fontWeight: 600}}>{item.title}</span>}
                                    description={
                                        <Text type={item.type === 'earn' ? 'success' : 'danger'}>
                                            {item.type === 'earn' ? '获得' : '消费'}
                                        </Text>
                                    }
                                />
                                <Text strong style={{color: item.amount.startsWith('+') ? 'green' : 'red'}}>
                                    {item.amount}
                                </Text>
                            </List.Item>
                        )}
                    />
                )}
            </Card>

            {/* 游戏转账弹窗 */}
            <Modal
                open={gameTransferModal.visible}
                onCancel={() => setGameTransferModal({...gameTransferModal, visible: false})}
                onOk={handleConfirmTransfer}
                centered
                okText="确认"
                cancelText="取消"
            >
                <h3 style={{textAlign: 'center'}}>
                    {gameTransferModal.type === 'deposit' ? '给游戏加钱' : '从游戏提现'}
                </h3>

                <div style={{marginTop: 12}}>
                    <p>游戏：{gameTransferModal.gameName}</p>

                    <Space wrap style={{marginBottom: 12}}>
                        {presetAmounts.map((amount) => (
                            <Button
                                key={amount}
                                type={transferAmount === amount ? 'primary' : 'default'}
                                onClick={() => setTransferAmount(amount)}
                            >
                                {amount}
                            </Button>
                        ))}
                    </Space>

                    <Input
                        placeholder="请输入金额"
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(e.target.value)}
                        type="number"
                        min={0}
                    />
                </div>
            </Modal>

            {/* 充值流程弹窗（步骤 1/2） */}
            <Modal
                key={rechargeModalKey}
                open={showRechargeModal}
                onCancel={closeRecharge}
                footer={null}
                centered
                closeIcon={false}
                bodyStyle={{padding: 24, borderRadius: 16}}
            >
                <h3 style={{textAlign: 'center', marginBottom: 24, fontSize: 18, fontWeight: 600}}>
                    充值流程
                </h3>

                <Steps current={currentStep} size="small" style={{marginBottom: 24}}>
                    <Step title="填写充值金额"/>
                    <Step title="选择充值方式"/>
                </Steps>

                {currentStep === 0 && (
                    <div>
                        {/* Step 1: 预设金额 */}
                        <Space wrap style={{marginBottom: 12}}>
                            {presetAmounts.map((amount) => (
                                <Button
                                    key={amount}
                                    type={rechargeAmount === amount ? 'primary' : 'default'}
                                    onClick={() => setRechargeAmount(amount)}
                                >
                                    {amount}
                                </Button>
                            ))}
                        </Space>

                        {/* 自定义金额 */}
                        <InputNumber<string>
                            value={rechargeAmount}
                            onChange={(value) => setRechargeAmount(value?.toString() || '')}
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                fontSize: '16px',
                                borderRadius: 8,
                                border: '1px solid #424242',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                            }}
                            min={'1'}
                            placeholder="请输入充值金额"
                            stringMode
                        />

                        <Button type="primary" block style={{marginTop: 16}} onClick={handleRechargeStep}>
                            下一步
                        </Button>
                    </div>
                )}

                {currentStep === 1 && (
                    <div>
                        {/* Step 2: 选择网络（示例仅 TRC20，可自行添加 ERC20） */}
                        <div
                            onClick={() => handleRechargeClick('trx')}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                padding: '12px 16px',
                                border: '1px solid #424242',
                                borderRadius: 12,
                                marginBottom: 16,
                                cursor: 'pointer',
                                transition: 'background-color 0.3s ease',
                            }}
                        >
                            <img src="/icons/usdt-trc20.png" alt="TRC20" style={{width: 32, height: 32}}/>
                            <div>
                                <div style={{fontWeight: 500}}>USDT - TRC-20 网络</div>
                                <div style={{fontSize: 12, color: '#999'}}>手续费低，转账更快</div>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* 地址弹窗（由 showAddressModal 独立控制） */}
            <Modal
                open={showAddressModal}
                onCancel={() => setShowAddressModal(false)}
                footer={null}
                centered
                closeIcon={false}
                bodyStyle={{
                    padding: 24,
                    borderRadius: 16,
                    color: '#fff',
                }}
            >
                {/* 标题 */}
                <h3
                    style={{
                        fontSize: 18,
                        fontWeight: 600,
                        textAlign: 'center',
                        marginBottom: 12,
                    }}
                >
                    {selectedNetwork === 'eth'
                        ? 'USDT - ERC-20 收款地址'
                        : 'USDT - TRC-20 收款地址'}
                </h3>

                {/* 金额 */}
                <div
                    style={{
                        textAlign: 'center',
                        marginBottom: 16,
                        fontSize: 20,
                        fontWeight: 700,
                        color: '#ffd666',
                    }}
                >
                    {rechargeAmountFromApi} USDT
                </div>

                {/* 二维码 */}
                <div style={{ textAlign: 'center', marginBottom: 16 }}>
                    <QRCodeCanvas
                        value={depositAddress}
                        size={200}
                        level="H"
                        includeMargin={true}
                        imageSettings={{
                            src:
                                selectedNetwork === 'eth'
                                    ? '/icons/usdt-erc20.png'
                                    : '/icons/usdt-trc20.png',
                            height: 30,
                            width: 30,
                            excavate: true,
                        } as any}
                    />
                </div>

                {/* 地址 */}
                <div
                    style={{
                        wordBreak: 'break-all',
                        background: '#2a2a2a',
                        color: '#fff',
                        padding: 12,
                        borderRadius: 8,
                        marginBottom: 12,
                        textAlign: 'center',
                        fontSize: 14,
                    }}
                >
                    {depositAddress}
                </div>

                {/* 倒计时 */}
                <div style={{ textAlign: 'center', marginBottom: 16, color: '#bbb' }}>
                    ⏳ 地址有效期：{countdown}
                </div>

                {/* 按钮 */}
                <Button
                    type="primary"
                    block
                    style={{
                        background: '#ffb800',
                        borderColor: '#ffb800',
                        color: '#000',
                        fontWeight: 600,
                    }}
                    onClick={() => {
                        navigator.clipboard.writeText(depositAddress || '');
                        message.success('地址已复制');
                    }}
                >
                    复制地址
                </Button>

                <Button
                    block
                    type="default"
                    style={{
                        marginTop: 12,
                        borderColor: '#555',
                        background: '#2a2a2a',
                        color: '#fff',
                    }}
                    onClick={async () => {
                        const ok: any = await confirm_topup({addr: depositAddress});
                        if (ok?.code === 0){
                            message.success('已确认转账，我们将尽快处理');
                            setShowAddressModal(false);
                        }else{
                            message.error("确认失败")
                        }
                    }}
                >
                    我已完成转账
                </Button>
            </Modal>

            <Modal
                open={showExistingTopupModal}
                onCancel={() => setShowExistingTopupModal(false)}
                footer={null}
                centered
                closable={false}
                bodyStyle={{
                    padding: 24,
                    borderRadius: 16,
                    color: '#fff',
                }}
            >
                {/* 标题 */}
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                    <img src="/icons/icons8-warning-48.png" alt="warning" style={{ width: 30, height: 30, marginRight: 8 }} />
                    <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>存在进行中的充值</h3>
                </div>

                {/* 金额 */}
                <div style={{ fontSize: 16, marginBottom: 12 }}>
                    金额：<span style={{ fontWeight: 700, color: '#ffd666' }}>{existingTopup.amount}</span> USDT
                </div>

                {/* 地址 */}
                <div style={{ fontSize: 16, marginBottom: 12 }}>
                    地址：
                    <div
                        style={{
                            marginTop: 6,
                            padding: 10,
                            background: '#2a2a2a',
                            borderRadius: 8,
                            wordBreak: 'break-all',
                            textAlign: 'center',
                            fontSize: 14,
                        }}
                    >
                        {existingTopup?.addr}
                    </div>
                </div>

                {/* 按钮 */}
                <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                    <Button
                        block
                        style={{
                            background: '#2a2a2a',
                            borderColor: '#555',
                            color: '#fff',
                            fontWeight: 500,
                        }}
                        onClick={async () => {
                            const ok: any = await cancel_topup({addr: existingTopup?.addr});
                            if (ok?.code === 0) {
                                message.success("取消成功")
                                setShowExistingTopupModal(false);
                                closeRecharge(); // 彻底清空流程
                            }else{
                                message.error("取消失败")
                            }
                        }}
                    >
                        取消该充值
                    </Button>
                    <Button
                        block
                        style={{
                            background: '#ffb800',
                            borderColor: '#ffb800',
                            color: '#000',
                            fontWeight: 600,
                        }}
                        onClick={() => {
                            // 用户确认继续 → 打开旧单地址弹窗
                            setRechargeAmountFromApi(existingTopup.amount);
                            setDepositAddress(existingTopup.addr);
                            setExpiredAt(existingTopup.expired_at);

                            setShowExistingTopupModal(false);
                            setShowRechargeModal(false);
                            setShowAddressModal(true);

                            resetRechargeOnly();
                        }}
                    >
                        继续当前充值
                    </Button>
                </div>
            </Modal>
        </div>
    );
};

// -------------------- 子组件：余额卡片 --------------------
const BalanceCard: React.FC<{
    title: string;
    value: number | string;
    unit: string;
    actions: Array<{label: string; icon?: React.ReactNode; onClick?: () => void; disabled?: boolean;}>;
    iconColor: string;
}> = ({title, value, unit, actions, iconColor}) => {
    const num = parseFloat(String(value));
    const isNum = !isNaN(num);

    return (
        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.6, ease: 'easeOut'}}
        >
            <Card style={{borderRadius: 16}} bodyStyle={{padding: 20}}>
                <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
                    <Text style={{fontSize: 16}}>{title}余额：</Text>
                    <div style={{fontSize: 28, fontWeight: 700, color: iconColor}}>
                        {isNum ? (
                            <CountUp start={0} end={num} duration={.5} decimals={2} separator=","/>
                        ) : (
                            String(value)
                        )}{' '}
                        <span style={{fontSize: 16, fontWeight: 500}}>{unit}</span>
                    </div>

                    <Row gutter={[12, 12]} style={{marginTop: 8}}>
                        {actions.map((action) => (
                            <Col span={12} key={action.label}>
                                <Button
                                    icon={action.icon}
                                    onClick={action.onClick}
                                    style={{width: '100%', borderRadius: 8}}
                                    disabled={action.disabled}
                                >
                                    {action.label}
                                </Button>
                            </Col>
                        ))}
                    </Row>
                </div>
            </Card>
        </motion.div>
    );
};

export default Wallet;
