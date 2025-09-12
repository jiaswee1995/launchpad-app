// src/pages/P2P/types.ts
export type FiatCode = 'CNY' | 'USD' | 'SGD' | 'MYR' | 'HKD';
export type FiatItem = { code: FiatCode; symbol: string };

export type View = 'market' | 'my' | 'history';

export type PaymentInfo = {
	orderNo: string;
	amountFiat: number;
	amountUsdt: number;
	payeeName: string;
	bankName?: string;
	accountNo?: string;
	qrContent?: string;
	expireAt: number;
	method: string;
};

export type OrderStatus = 'unpaid' | 'paid' | 'completed' | 'cancelled' | 'expired';

export type Order = {
	id: string;
	orderNo: string;
	side: 'buy' | 'sell';
	username: string;
	avatar?: string;
	createdAt: number;
	amountUsdt: number;
	priceCny: number;   // 历史订单单价（CNY/USDT）
	payMethod: string;
	status: OrderStatus;
	payment?: Omit<PaymentInfo, 'amountFiat' | 'amountUsdt'> & { amountFiatCny: number };
};
