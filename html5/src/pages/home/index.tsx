import React, { useState, useEffect } from 'react';
import {Badge, Card, Carousel, message} from 'antd';
import LoginPrompt from '../../components/login_modal';
import GameLoading from '../../components/game_loading';
import { game_start } from '../../repo/game';
import { getAccessToken } from "../../hooks/auth";
import InstallButton from "../../components/pwa_install_manager";
import { motion } from 'framer-motion';
import './index.css'

const casinoGames = [
	{ id: 'evo', name: 'Evolution Gaming', image: '/games/evo.webp', tag: 'Hot', path: '', disabled: false },
	{ id: 'sexy', name: 'Sexy Baccarat', image: '/games/sexy.webp', tag: 'New', path: '', disabled: false },
	{ id: 'mt-tw', name: 'MT Live', image: '/games/mt-tw.jpeg', tag: 'Coming Soon', path: '', disabled: true },
];

const pokerGames = [
	{ id: 'poker', name: 'Texas Poker', image: '/games/poker.webp', tag: 'Coming Soon', path: '', disabled: true },
];

const LiveBetGames = [
	{ id: '4dmy', name: '4D (Malaysia)', image: '/games/4dmy.jpg', tag: 'Coming Soon', path: '', disabled: true },
	{ id: 'football', name: 'Football Bet', image: '/games/football.webp', tag: 'Coming Soon', path: '', disabled: true },
	{ id: 'basketball', name: 'Basketball Bet', image: '/games/basketball.webp', tag: 'Coming Soon', path: '', disabled: true },
	{ id: 'mma', name: 'MMA Bet', image: '/games/mma.webp', tag: 'Coming Soon', path: '', disabled: true },
];

const bannerImages = [
	'/banners/wallet-banner1.webp',
	'/banners/wallet-banner2.webp',
	'/banners/wallet-banner3.webp',
];

const Home: React.FC = () => {
	const [loginVisible, setLoginVisible] = useState(false);
	const [loadingGameId, setLoadingGameId] = useState<string | null>(null);
	const [isPwaMode, setIsPwaMode] = useState(false);

	useEffect(() => {
		const isPWA =
			window.matchMedia('(display-mode: standalone)').matches ||
			(window.navigator as any).standalone === true;
		setIsPwaMode(isPWA);
	}, []);

	const handleStartGame = async (game: any) => {
		const token = getAccessToken();
		if (!token) {
			setLoginVisible(true);
			return;
		}

		setLoadingGameId(game.id);

		try {
			if (game.path) {
				window.location.href = `/game?path=${encodeURIComponent(game.path)}`;
			} else {
				const res: any = await game_start(game.id, {});
				if (res?.data?.url) {
					const encodedUrl = encodeURIComponent(res.data.url);
					window.location.href = `/game?external=${encodedUrl}`;
				} else {
					message.error('启动游戏失败');
				}
			}
		} catch (e) {
			console.error(e);
			message.error('启动游戏异常');
		} finally {
			setLoadingGameId(null);
		}
	};

	return (
		<div style={{ paddingBottom: 80 }}>
			{/* Banner Carousel */}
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
								boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
							}}
						/>
					</div>
				))}
			</Carousel>


			{/* Casino 区块 */}
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.6, ease: 'easeOut' }}
			>
				<div style={{ padding: '16px', color: '#fff' }}>
				<h3>Casino</h3>
				<div style={{
					display: 'grid',
					gridTemplateColumns: 'repeat(3, 1fr)',
					gap: 12,
				}}>
					{casinoGames.map((game) => (
						<Badge.Ribbon text={game.tag} color={game.tag === 'New' ? 'green' : 'orange'}>
							<Card
								hoverable={!game.disabled}
								style={{
									borderRadius: 12,
									overflow: 'hidden',
									filter: game.disabled ? 'grayscale(1) brightness(0.6)' : 'none', // 置灰
									cursor: game.disabled ? 'not-allowed' : 'pointer',
								}}
								bodyStyle={{ padding: 8 }}
								onClick={() => {
									if (!game.disabled && !loadingGameId) handleStartGame(game);
								}}
							>
								<img
									src={game.image}
									alt={game.name}
									style={{
										height: 110,
										objectFit: 'cover',
										width: '100%',
										display: 'block',
										pointerEvents: game.disabled ? 'none' : 'auto',
									}}
									onError={(e) => {
										e.currentTarget.src = '/fallback.png';
									}}
								/>
								<div
									style={{
										fontSize: 12,
										textAlign: 'center',
										whiteSpace: 'nowrap',
										overflow: 'hidden',
										textOverflow: 'ellipsis',
										marginTop: 6,
										fontWeight: 500,
									}}
								>
									{game.name}
								</div>
							</Card>
						</Badge.Ribbon>
					))}
				</div>
			</div>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.6, ease: 'easeOut' }}
			>
				<div style={{ padding: '16px', color: '#fff' }}>
					<h3>Texas Poker</h3>
					<div style={{
						display: 'grid',
						gridTemplateColumns: 'repeat(3, 1fr)',
						gap: 12,
					}}>
						{pokerGames.map((game) => (
							<Badge.Ribbon text={game.tag} color={"orange"}>
								<Card
									hoverable={!game.disabled}
									style={{
										borderRadius: 12,
										overflow: 'hidden',
										filter: game.disabled ? 'grayscale(1) brightness(0.6)' : 'none', // 置灰
										cursor: game.disabled ? 'not-allowed' : 'pointer',
									}}
									bodyStyle={{ padding: 8 }}
									onClick={() => {
										if (!game.disabled && !loadingGameId) handleStartGame(game);
									}}
								>
									<img
										src={game.image}
										alt={game.name}
										style={{
											height: 110,
											objectFit: 'cover',
											width: '100%',
											display: 'block',
											pointerEvents: game.disabled ? 'none' : 'auto',
										}}
										onError={(e) => {
											e.currentTarget.src = '/fallback.png';
										}}
									/>
									<div
										style={{
											fontSize: 12,
											textAlign: 'center',
											whiteSpace: 'nowrap',
											overflow: 'hidden',
											textOverflow: 'ellipsis',
											marginTop: 6,
											fontWeight: 500,
										}}
									>
										{game.name}
									</div>
								</Card>
							</Badge.Ribbon>
						))}
					</div>
				</div>
			</motion.div>

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.6, ease: 'easeOut' }}
			>
				<div style={{ padding: '16px', color: '#fff' }}>
					<h3>Live Bets</h3>
					<div style={{
						display: 'grid',
						gridTemplateColumns: 'repeat(3, 1fr)',
						gap: 12,
					}}>
						{LiveBetGames.map((game) => (
							<Badge.Ribbon text={game.tag} color={"orange"}>
								<Card
									hoverable={!game.disabled}
									style={{
										borderRadius: 12,
										overflow: 'hidden',
										filter: game.disabled ? 'grayscale(1) brightness(0.6)' : 'none', // 置灰
										cursor: game.disabled ? 'not-allowed' : 'pointer',
									}}
									bodyStyle={{ padding: 8 }}
									onClick={() => {
										if (!game.disabled && !loadingGameId) handleStartGame(game);
									}}
								>
									<img
										src={game.image}
										alt={game.name}
										style={{
											height: 110,
											objectFit: 'cover',
											width: '100%',
											display: 'block',
											pointerEvents: game.disabled ? 'none' : 'auto',
										}}
										onError={(e) => {
											e.currentTarget.src = '/fallback.png';
										}}
									/>
									<div
										style={{
											fontSize: 12,
											textAlign: 'center',
											whiteSpace: 'nowrap',
											overflow: 'hidden',
											textOverflow: 'ellipsis',
											marginTop: 6,
											fontWeight: 500,
										}}
									>
										{game.name}
									</div>
								</Card>
							</Badge.Ribbon>
						))}
					</div>
				</div>
			</motion.div>

			{/* APP 下载区（仅非PWA显示） */}
			{!isPwaMode && (
				<div style={{ padding: '16px', color: '#fff', textAlign: 'center' }}>
					<img src="/logo.svg" alt="app" style={{ maxWidth: 220 }} />
					<div style={{ fontWeight: 600, marginTop: 8 }}>NEW CTUNAI APP</div>
					<div>Most Realistic Gaming Experience</div>
					<div style={{ marginTop: 10 }}>
						<InstallButton />
					</div>
				</div>
			)}

			{/* 代言人 */}
			<div style={{ padding: 16 }}>
				<img src="/assets/ambassador.png" alt="Jacky Wu" style={{ width: '100%', borderRadius: 8 }} />
			</div>

			{/* Footer */}
			<div style={{ background: '#0044cc', color: '#fff', textAlign: 'center', padding: 16, fontSize: 12 }}>
				<div>© 2025 CTUNAI. All Rights Reserved.</div>
				<div>We accept: FPX, Touch&Go, BTC, USDT, ETH</div>
				<div style={{ marginTop: 6 }}>Support: 24/7 Live Chat</div>
			</div>

			{/* 弹窗 & loading */}
			{loadingGameId !== null && <GameLoading />}
			<LoginPrompt visible={loginVisible} onClose={() => setLoginVisible(false)} />
		</div>
	);
};

export default Home;
