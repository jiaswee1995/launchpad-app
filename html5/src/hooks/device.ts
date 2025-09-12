function generateUUID(): string {
	return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c: string) => {
		const r = crypto.getRandomValues(new Uint8Array(1))[0] & 15;
		const v = c === 'x' ? r : (r & 0x3) | 0x8;
		return v.toString(16);
	});
}

export function getOrCreateDeviceId(): string {
	let deviceId = localStorage.getItem('device_id');
	if (!deviceId) {
		deviceId = generateUUID();
		localStorage.setItem('device_id', deviceId);
	}
	return deviceId;
}
