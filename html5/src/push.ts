import {getOrCreateDeviceId} from "./hooks/device";
import {save_public_subscription, save_subscription} from "./repo/auth";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
	const padding = '='.repeat((4 - base64String.length % 4) % 4)
	const base64 = (base64String + padding)
	.replace(/-/g, '+')
	.replace(/_/g, '/')
	const rawData = window.atob(base64)
	return new Uint8Array([...rawData].map(char => char.charCodeAt(0)))
}

export async function subscribeToPush() {
	if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
		alert('当前浏览器不支持 Web 推送')
		return
	}

	const sw = await navigator.serviceWorker.register('/sw.js')
	console.log('Service Worker 注册成功')

	const permission = await Notification.requestPermission()
	if (permission !== 'granted') {
		alert('请允许通知权限')
		return
	}

	const subscription = await sw.pushManager.subscribe({
		userVisibleOnly: true,
		applicationServerKey: urlBase64ToUint8Array('BNN9b4bBuKAPtPvKwg8lty1fhmqxvTVuGwe7ML0OyWDHoa4boIUaz2HlltGDERS5AyBNrMAxPMnujSNk2eiFLMI')
	})

	// 判断是否已登录（例如有 token）
	const token = localStorage.getItem('token')
	const device_id = getOrCreateDeviceId();

	if (token) {
		// 登录状态下 → 发给后端保存为用户私有订阅
		await save_subscription({device_id, subscription})
	} else {
		// 未登录 → 作为公共订阅保存
		await save_public_subscription({device_id, subscription})
	}
}
