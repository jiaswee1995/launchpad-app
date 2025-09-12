import { useEffect, useState } from "react";
import { Modal, Button } from "antd";
import { DownloadOutlined } from "@ant-design/icons";

// 扩展 navigator.standalone（iOS Safari 独有）
declare global {
	interface Navigator {
		standalone?: boolean;
	}
}

interface BeforeInstallPromptEvent extends Event {
	prompt: () => Promise<void>;
	userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

// 判断是否是 iOS（任意浏览器）
const isIOS = () => {
	const ua = window.navigator.userAgent.toLowerCase();
	return /iphone|ipad|ipod/.test(ua);
};

// 判断是否已经安装为 PWA（独立模式运行）
const isRunningAsPWA = () => {
	return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
};

const InstallButton = () => {
	const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
	const [showIOSPrompt, setShowIOSPrompt] = useState(false);
	const [isInstalled, setIsInstalled] = useState(false);

	useEffect(() => {
		// 初始化是否是 PWA 模式
		setIsInstalled(isRunningAsPWA());

		// 捕捉 Android beforeinstallprompt 事件
		const handler = (e: Event) => {
			e.preventDefault();
			setDeferredPrompt(e as BeforeInstallPromptEvent);
		};

		window.addEventListener("beforeinstallprompt", handler);
		return () => window.removeEventListener("beforeinstallprompt", handler);
	}, []);

	const handleClick = () => {
		if (isInstalled) return;

		if (isIOS()) {
			setShowIOSPrompt(true);
		} else if (deferredPrompt) {
			deferredPrompt.prompt();
		}
	};

	const handleClose = () => {
		setShowIOSPrompt(false);
	};

	if (isInstalled) return null;

	return (
		<>
			<Button
				type="primary"
				icon={<DownloadOutlined />}
				onClick={handleClick}
			>
				Install
			</Button>

			<Modal
				open={showIOSPrompt}
				footer={null}
				closable={true}
				onCancel={handleClose}
				centered
				bodyStyle={{
					textAlign: "center",
					padding: 24,
					borderRadius: 16,
				}}
			>
				<div style={{ fontSize: 16, marginBottom: 20, lineHeight: 1.6 }}>
					For the best experience, we recommend<br />
					installing the <strong>CTUNAI</strong> app to your<br />
					home screen!
				</div>

				<div style={{ marginBottom: 24 }}>
					<div style={{ fontSize: 14 }}>Click the</div>
					<img
						src="/icons/ios-share.svg"
						alt="share icon"
						style={{ width: 40, margin: "12px auto" }}
					/>
					<div style={{ fontSize: 14 }}>icon in your browser</div>
				</div>

				<div style={{ marginBottom: 24 }}>
					<div style={{ fontSize: 14 }}>Then select:</div>
					<div
						style={{
							border: "1px solid",
							padding: "10px 16px",
							borderRadius: 8,
							display: "inline-flex",
							alignItems: "center",
							gap: 8,
							marginTop: 12,
							fontWeight: 500,
							fontSize: 14,
						}}
					>
						Add to Home Screen
						<img src="/icons/ios-add.svg" alt="add icon" style={{ width: 16 }} />
					</div>
				</div>

				<Button
					onClick={handleClose}
					style={{
						border: "1px solid #000",
						color: "#000",
						fontWeight: 500,
						borderRadius: 6,
						width: "100%",
						maxWidth: 240,
						height: 40,
					}}
					type="text"
				>
					Close
				</Button>
			</Modal>
		</>
	);
};

export default InstallButton;
