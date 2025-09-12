// src/pages/P2P/P2pTrading.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Card, Col, Empty, Grid, message, Modal, Row, Spin, Tag, Typography } from 'antd';
import { LoadingOutlined, ArrowDownOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import {cancel_order, do_buy, get_list, get_my_orders, get_order_history} from '../../repo/p2p'; // 你自己的列表接口
import HeaderBar from './components/HeaderBar';
import OrderCard from './components/OrderCard';
import BuyModal from './components/BuyModal';
import PayModal from './components/PayModal';
import { FiatItem, Order, PaymentInfo, View } from './types';
import { honor, renderAvatar, renderIcon, renderOfficialTag, toNum } from './utils';
import './index.css';

const { Text } = Typography;
const { useBreakpoint } = Grid;
const { confirm } = Modal;

const LIMIT = 10;
const PULL_THRESHOLD = 70;
const PULL_MAX = 130;

const P2pTrading: React.FC = () => {
    const navigate = useNavigate();
    const [view, setView] = useState<View>('market');
    const [type, setType] = useState<'buy' | 'sell'>('buy');
    const isBuy = type === 'buy';

    // Market
    const [data, setData] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [inited, setInited] = useState(false);

    // Orders
    const [orders, setOrders] = useState<Order[]>([]);
    const [ordersPage, setOrdersPage] = useState(1);
    const [ordersHasMore, setOrdersHasMore] = useState(true);
    const [ordersLoading, setOrdersLoading] = useState(false);

    // 控制
    const loadingRef = useRef(false);
    const sentinelRef = useRef<HTMLDivElement | null>(null);
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const startYRef = useRef(0);
    const pullingRef = useRef(false);
    const [pullY, setPullY] = useState(0);
    const [ptrStatus, setPtrStatus] = useState<'pull' | 'release' | 'loading'>('pull');

    // 买入流程
    const [buyOpen, setBuyOpen] = useState(false);
    const [buyStep, setBuyStep] = useState(0);
    const [merchant, setMerchant] = useState<any | null>(null);
    const [usdt, setUsdt] = useState<number | null>(null);
    const [payMethod, setPayMethod] = useState<string | null>(null);
    const [placing, setPlacing] = useState(false);

    // 付款弹窗
    const [payOpen, setPayOpen] = useState(false);
    const [payment, setPayment] = useState<PaymentInfo | null>(null);
    const [remainSec, setRemainSec] = useState(0);

    const typParam = useMemo(() => (isBuy ? 0 : 1), [isBuy]);

    // 法币
    const FIATS: readonly FiatItem[] = [
        { code: 'CNY', symbol: '¥' },
        { code: 'USD', symbol: '$' },
        { code: 'SGD', symbol: 'S$' },
        { code: 'MYR', symbol: 'RM' },
        { code: 'HKD', symbol: 'HK$' },
    ] as const;

    const [fiat, setFiat] = useState<FiatItem['code']>('CNY');

    /** 拉取市场数据 */
    const fetchPage = useCallback(async (targetPage: number, reset = false) => {
        if (loadingRef.current) return;
        loadingRef.current = true;
        setLoading(true);
        try {
            const res: any = await get_list({ typ: typParam, page: targetPage, limit: LIMIT, currency_type: fiat });
            if (res?.code === 0) {
                const list = res?.data?.list ?? res?.list ?? res?.data ?? [];
                const total = res?.data?.total ?? res?.total ?? undefined;
                const arr = Array.isArray(list) ? list : [];

                let nextLen = 0;
                setData(prev => {
                    nextLen = (reset ? 0 : prev.length) + arr.length;
                    return reset ? arr : [...prev, ...arr];
                });

                if (typeof total === 'number') setHasMore(nextLen < total);
                else setHasMore(arr.length === LIMIT);

                setPage(targetPage);
                if (reset) setInited(true);
            } else {
                message.error(res?.msg || '加载失败');
                if (reset) setData([]);
                setHasMore(false);
                if (reset) setInited(true);
            }
        } catch (e: any) {
            message.error(e?.message || '网络错误');
            if (reset) setData([]);
            setHasMore(false);
            if (reset) setInited(true);
        } finally {
            setLoading(false);
            loadingRef.current = false;
        }
    }, [typParam, fiat]);

    /** 拉取我的订单/历史 */
    const fetchOrders = useCallback(async (targetPage: number, reset = false) => {
        setOrdersLoading(true);
        try {
            const api = view === 'my' ? get_my_orders : get_order_history;
            const res: any = await api({ page: targetPage, limit: LIMIT, currency_type: fiat });
            if (res?.code === 0) {
                const list: Order[] = res?.data?.list ?? [];
                const total: number | undefined = res?.data?.total;

                let nextLen = 0;
                setOrders(prev => {
                    nextLen = (reset ? 0 : prev.length) + list.length;
                    return reset ? list : [...prev, ...list];
                });

                if (typeof total === 'number') setOrdersHasMore(nextLen < total);
                else setOrdersHasMore(list.length === LIMIT);

                setOrdersPage(targetPage);
            } else {
                message.error(res?.msg || '加载失败');
                if (reset) setOrders([]);
                setOrdersHasMore(false);
            }
        } catch (e: any) {
            message.error(e?.message || '网络错误');
            if (reset) setOrders([]);
            setOrdersHasMore(false);
        } finally {
            setOrdersLoading(false);
        }
    }, [view, fiat]);

    /** 生命周期：视图切换 */
    useEffect(() => {
        if (view === 'market') {
            setData([]); setHasMore(true); setPage(1); setInited(false);
            fetchPage(1, true);
        } else {
            setOrders([]); setOrdersHasMore(true); setOrdersPage(1);
            fetchOrders(1, true);
        }
    }, [view, fetchPage, fetchOrders, typParam]);

    useEffect(() => {
        if (view !== 'my') return;
        const t = setInterval(() => fetchOrders(1, true), 10000);
        return () => clearInterval(t);
    }, [view, fetchOrders]);

    // 无限加载
    useEffect(() => {
        if (view !== 'market') return;
        if (!sentinelRef.current) return;
        const el = sentinelRef.current;
        const io = new IntersectionObserver(entries => {
            const isInView = entries.some(e => e.isIntersecting);
            if (isInView && hasMore && inited && !loadingRef.current) fetchPage(page + 1);
        }, { rootMargin: '200px 0px' });
        io.observe(el);
        return () => io.disconnect();
    }, [view, fetchPage, hasMore, inited, page]);

    // 退出
    const handleExit = () => {
        confirm({
            title: '确认离开 P2P 列表？',
            okText: '确认离开',
            cancelText: '取消',
            centered: true,
            onOk: () => navigate('/wallet', { replace: true }),
        });
    };

    // 打开购买
    const openBuy = (m: any) => {
        setMerchant(m);
        setUsdt(null);
        setPayMethod(null);
        setBuyStep(0);
        setBuyOpen(true);
    };

    // 价格/限额换算
    const priceCny = merchant?.rate ?? 0;
    const pricePerUsdtFiat = useMemo(() => (+priceCny || 0) * 1 /* fx */ , [priceCny]);
    const minLimitUsdt = toNum(merchant?.min_limit);
    const maxLimitUsdt = toNum(merchant?.max_limit);
    const stock = merchant?.amount ?? 0;

    const fiatAmount = useMemo(() => +( ((usdt ?? 0) * pricePerUsdtFiat).toFixed(2) ), [usdt, pricePerUsdtFiat]);

    // 下单
    const placeOrder = async () => {
        if (!merchant) return;
        if (!(usdt && usdt > 0)) return message.warning('请输入有效数量');
        if (!payMethod) return message.warning('请选择支付方式');

        try {
            setPlacing(true);
            const res: any = await do_buy({
                doc_no: String(merchant.doc_no ?? merchant.id),
                amount: +Number(usdt).toFixed(2),
                payment_method: payMethod!,
            })
            console.log(res)
            if (res.code !== 0 || !res.data) {
                throw new Error(res.msg || '下单失败');
            }
            const expireAt = res?.data?.expired_at * 1000;
            const payInfo: PaymentInfo = {
                orderNo: res?.data?.doc_no,
                amountFiat: fiatAmount,
                amountUsdt: res?.data?.amount,
                payeeName: '张三',
                bankName: payMethod.includes('银行') ? '中国工商银行' : undefined,
                accountNo: payMethod.includes('银行') ? '6222 **** **** 8888' : undefined,
                qrContent: (payMethod.includes('支付宝') || payMethod.includes('微信')) ? 'pay://example/paycode/abcdef' : undefined,
                expireAt,
                method: payMethod,
            };
            await new Promise(r => setTimeout(r, 300));
            message.success('下单成功，请在 15 分钟内完成付款');
            setBuyOpen(false);
            setPayment(payInfo);
            setPayOpen(true);
            if (view !== 'market') fetchOrders(1, true);
        } finally {
            setPlacing(false);
        }
    };

    // 继续付款
    const continuePay = (ord: Order) => {
        if (!ord.payment) return message.info('该订单无需继续付款');
        const mapped: PaymentInfo = {
            orderNo: ord.payment.orderNo,
            amountFiat: +(ord.amountUsdt * ord.priceCny * 1 /* fx */).toFixed(2),
            amountUsdt: ord.amountUsdt,
            payeeName: ord.payment.payeeName,
            bankName: ord.payment.bankName,
            accountNo: ord.payment.accountNo,
            qrContent: ord.payment.qrContent,
            expireAt: ord.payment.expireAt,
            method: ord.payment.method,
        };
        setPayment(mapped);
        setPayOpen(true);
    };

    // 取消订单
    const doCancel = async (ord: Order) => {
        const hide = message.loading('正在取消…');
        try {
            const res: any = await cancel_order(ord.id);
            if (res.code === 0) {
                message.success('已取消订单');
                fetchOrders(1, true);
            } else message.error('取消失败');
        } finally { hide(); }
    };

    // 支付倒计时
    useEffect(() => {
        if (!payOpen || !payment) return;
        const tick = () => {
            const leftMs = payment.expireAt - Date.now();
            const leftSec = Math.max(0, Math.floor(leftMs / 1000));
            setRemainSec(leftSec);
            if (leftSec <= 0) message.warning('订单已超时，请重新下单');
        };
        tick();
        const t = setInterval(tick, 1000);
        return () => clearInterval(t);
    }, [payOpen, payment]);

    // 复制
    const copy = async (txt?: string, label?: string) => {
        if (!txt) return;
        try { await navigator.clipboard.writeText(String(txt)); message.success(label || '已复制'); }
        catch { message.error('复制失败，请手动选择复制'); }
    };

    // 下拉刷新
    const onTouchStart = (e: React.TouchEvent) => {
        const sc = scrollRef.current;
        if (!sc) return;
        if (sc.scrollTop > 0 || ptrStatus === 'loading') return;
        pullingRef.current = true;
        startYRef.current = e.touches[0].clientY;
        setPtrStatus('pull');
    };
    const onTouchMove = (e: React.TouchEvent) => {
        const sc = scrollRef.current;
        if (!sc || !pullingRef.current || ptrStatus === 'loading') return;
        const dy = e.touches[0].clientY - startYRef.current;
        if (dy <= 0) { setPullY(0); return; }
        const damped = Math.min(PULL_MAX, dy * 0.5);
        setPullY(damped);
        setPtrStatus(damped >= PULL_THRESHOLD ? 'release' : 'pull');
        if (damped > 0) e.preventDefault();
    };
    const doRefresh = async () => {
        setPtrStatus('loading');
        setPullY(PULL_THRESHOLD);
        if (view === 'market') await fetchPage(1, true); else await fetchOrders(1, true);
        setPullY(0);
        setPtrStatus('pull');
    };
    const onTouchEnd = () => {
        if (!pullingRef.current) return;
        pullingRef.current = false;
        if (ptrStatus === 'release') { void doRefresh(); }
        else { setPullY(0); setPtrStatus('pull'); }
    };

    // 支付弹窗展示参数
    const screens = useBreakpoint();
    const isCompact = screens.xs || (typeof window !== 'undefined' && window.innerWidth <= 420);
    const modalWidth: any = isCompact ? '94vw' : 560;
    const qrSize = isCompact ? 140 : 180;
    const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

    return (
        <div style={{ minHeight: '100vh', background: '#0f0f0f', color: '#fff' }}>
            <div ref={scrollRef} onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} style={{ minHeight: '100vh' }}>
                {/* 顶部下拉指示条 */}
                <div style={{ height: PULL_THRESHOLD, marginBottom: -PULL_THRESHOLD, position: 'sticky', top: 'env(safe-area-inset-top, 0px)', zIndex: 200, pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bdbdbd', transform: `translateY(${pullY - PULL_THRESHOLD}px)` }}>
                    {ptrStatus === 'loading' ? <span><LoadingOutlined /> 正在刷新…</span> : <span><ArrowDownOutlined rotate={ptrStatus === 'release' ? 180 : 0} /> {ptrStatus === 'release' ? '松手即可刷新' : '下拉刷新'}</span>}
                </div>

                {/* Header */}
                <div style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(15,15,15,0.85)', backdropFilter: 'saturate(180%) blur(8px)', WebkitBackdropFilter: 'saturate(180%) blur(8px)', borderBottom: '1px solid #1f1f1f', paddingBottom: 8 }}>
                    <HeaderBar fiat={fiat} setFiat={setFiat} FIATS={FIATS} isBuy={isBuy} setType={setType} onExit={handleExit} onRefresh={() => doRefresh()} view={view} setView={setView} />
                </div>

                {/* Market */}
                {view === 'market' && (
                    <>
                        {data.length === 0 && !loading ? (
                            <div style={{ padding: 24, background: '#141414', borderRadius: 12, margin: '0 16px' }}>
                                <Empty description={<span style={{ color: '#aaa' }}>暂无数据</span>} image={Empty.PRESENTED_IMAGE_SIMPLE} />
                            </div>
                        ) : (
                            <>
                                {data.map((m: any, idx: number) => (
                                    <Card key={m.id ?? `${m.username}-${m.rate}-${m.amount}-${idx}`} style={{ borderRadius: 16, margin: '0 16px 16px', background: '#1e1e1e', border: '1px solid #333' }} bodyStyle={{ padding: 16 }}>
                                        <Row justify="space-between" align="middle" style={{ borderBottom: '1px dashed #444', paddingBottom: 8 }}>
                                            <Col style={{ display: 'flex', alignItems: 'center' }}>
                                                {renderAvatar(m.username, m.avatar)}
                                                <div style={{ marginLeft: 8 }}>
                                                    <div style={{ fontWeight: 600, fontSize: 16, display: 'flex', alignItems: 'center' }}>
                                                        {m.username}
                                                        {renderOfficialTag(!!m.is_official)}
                                                        {honor(m) && (
                                                            <span style={{ marginLeft: 6, color: '#90caf9', background: '#203040', border: '1px solid #2a4a70', borderRadius: 8, padding: '2px 6px', fontSize: 12 }}>
                                <SafetyCertificateOutlined style={{ marginRight: 4 }} />名誉商户
                              </span>
                                                        )}
                                                    </div>
                                                    <div style={{ color: '#aaa', fontSize: 12 }}>
                                                        Trade(s) {m.total_trades} · Completion {m.completion_rate}%
                                                    </div>
                                                </div>
                                            </Col>
                                            <Col>
                                                <button style={{ background: isBuy ? '#4CAF50' : '#e53935', color: '#fff', borderRadius: 8, padding: '6px 16px', border: 'none', cursor: 'pointer' }} onClick={() => openBuy(m)}>
                                                    {isBuy ? 'Buy' : 'Sell'}
                                                </button>
                                            </Col>
                                        </Row>

                                        <Row style={{ marginTop: 12, borderBottom: '1px dashed #444', paddingBottom: 8 }}>
                                            <Col xs={8}><Text style={{ fontSize: 12, color: '#888' }}>Price</Text><div style={{ fontSize: 16, fontWeight: 600 }}>{FIATS.find(f => f.code==='CNY')?.symbol} {((+m.rate || 0) * 1).toFixed(2)}</div></Col>
                                            <Col xs={8}><Text style={{ fontSize: 12, color: '#888' }}>Quantity</Text><div>{m.amount} USDT</div></Col>
                                            <Col xs={8}>
                                                <Text style={{ fontSize: 12, color: '#888' }}>Limit</Text>
                                                {(() => {
                                                    const minU = toNum(m.min_limit);
                                                    const maxU = toNum(m.max_limit);
                                                    const pricePerFiat = ((+m.rate || 0) * 1);
                                                    const minFiat = minU * pricePerFiat;
                                                    const maxFiat = maxU * pricePerFiat;
                                                    return (
                                                        <div>
                                                            ¥{minFiat.toFixed(2)} - {maxU === 0 ? <span style={{ fontSize: 16 }}>∞</span> : `¥${maxFiat.toFixed(2)}`}
                                                            <div style={{ color: '#9a9a9a', fontSize: 12, marginTop: 2 }}>({minU} USDT - {maxU === 0 ? '∞' : `${maxU} USDT`})</div>
                                                        </div>
                                                    );
                                                })()}
                                            </Col>
                                        </Row>

                                        <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                            {(m.ewt_payment_enabled ?? []).map((method: string) => (
                                                <Tag key={method} icon={renderIcon(method)} style={{ background: '#262626', border: '1px solid #444', borderRadius: 6, color: '#eee', padding: '4px 10px', fontSize: 12 }}>
                                                    {method}
                                                </Tag>
                                            ))}
                                        </div>
                                    </Card>
                                ))}
                                <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0' }}><Spin spinning={loading} /></div>
                                <div ref={sentinelRef} style={{ height: 1 }} />
                                {!hasMore && (
                                    <div style={{ margin: '0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div style={{ height: 1, background: '#2a2a2a', flex: 1 }} />
                                        <div style={{ fontSize: 12, color: '#9a9a9a', background: '#161616', border: '1px solid #2a2a2a', padding: '4px 10px', borderRadius: 999 }}>没有更多了</div>
                                        <div style={{ height: 1, background: '#2a2a2a', flex: 1 }} />
                                    </div>
                                )}
                            </>
                        )}
                    </>
                )}

                {/* 我的订单/历史 */}
                {(view === 'my' || view === 'history') && (
                    <>
                        {orders.length === 0 && !ordersLoading ? (
                            <div style={{ padding: 24, background: '#141414', borderRadius: 12, margin: '0 16px' }}>
                                <Empty description={<span style={{ color: '#aaa' }}>{view === 'my' ? '暂无正在进行的订单' : '暂无历史记录'}</span>} image={Empty.PRESENTED_IMAGE_SIMPLE} />
                            </div>
                        ) : (
                            <>
                                {orders.map(o => (
                                    <OrderCard key={o.id} order={o} fx={1} fiatSymbol="¥"
                                               onContinuePay={continuePay} onCancel={doCancel} onCopy={copy} />
                                ))}
                                <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0' }}>
                                    <Spin spinning={ordersLoading} />
                                </div>
                                {ordersHasMore && (
                                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
                                        <button onClick={() => fetchOrders(ordersPage + 1)} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #333', background: '#1e1e1e', color: '#eee' }}>加载更多</button>
                                    </div>
                                )}
                            </>
                        )}
                    </>
                )}

                {/* 购买弹窗 */}
                <BuyModal
                    open={buyOpen}
                    onClose={() => setBuyOpen(false)}
                    merchant={merchant}
                    buyStep={buyStep}
                    setBuyStep={setBuyStep}
                    usdt={usdt}
                    setUsdt={setUsdt}
                    payMethod={payMethod}
                    setPayMethod={setPayMethod}
                    placing={placing}
                    onPlace={placeOrder}
                    fiatSymbol="¥"
                    pricePerUsdtFiat={pricePerUsdtFiat}
                    minLimitUsdt={minLimitUsdt}
                    maxLimitUsdt={maxLimitUsdt}
                    stock={stock}
                    fiatAmount={fiatAmount}
                />

                {/* 支付信息弹窗 */}
                <PayModal
                    open={payOpen}
                    onClose={() => setPayOpen(false)}
                    payment={payment}
                    remainSec={remainSec}
                    fiatSymbol="¥"
                    isCompact={isCompact}
                    modalWidth={modalWidth}
                    qrSize={qrSize}
                    fmt={fmt}
                    onCopy={copy}
                    onPaid={() => { message.success('我已完成付款（待对方确认）'); setPayOpen(false); if (view !== 'market') fetchOrders(1, true); }}
                />
            </div>
        </div>
    );
};

export default P2pTrading;
