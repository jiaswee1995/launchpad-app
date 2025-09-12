import React, { useEffect, useState } from 'react';
import './index.css';

const COUNTDOWN_SECONDS = 10;

const TreasureBox: React.FC = () => {
	const [timeLeft, setTimeLeft] = useState(COUNTDOWN_SECONDS);
	const [canOpen, setCanOpen] = useState(false);
	const [isOpening, setIsOpening] = useState(false);
	const [rewardShown, setRewardShown] = useState(false);

	useEffect(() => {
		if (timeLeft <= 0) {
			setCanOpen(true);
			return;
		}
		const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
		return () => clearInterval(timer);
	}, [timeLeft]);

	const handleOpen = () => {
		if (!canOpen || isOpening) return;
		setIsOpening(true);

		setTimeout(() => {
			setIsOpening(false);
			setRewardShown(true);

			setTimeout(() => {
				setRewardShown(false);
				setTimeLeft(COUNTDOWN_SECONDS);
				setCanOpen(false);
			}, 3000);
		}, 2000); // 动画播放时间
	};

	return (
		<div className="treasure-box-container" onClick={handleOpen}>
			{!isOpening && !rewardShown && (
				<img
					src="/treasure-box.png"
					alt="Treasure Box"
					className={`box ${canOpen ? 'shake' : ''}`}
				/>
			)}
			{isOpening && (
				<img
					src="/treasure-box-open.gif"
					alt="Opening..."
					className="box opening"
				/>
			)}
			{rewardShown && (
				<div className="reward-popup">🎉 恭喜你获得了奖励！</div>
			)}
			{!canOpen && !isOpening && !rewardShown && (
				<div className="countdown">{timeLeft}s</div>
			)}
		</div>
	);
};

export default TreasureBox;
