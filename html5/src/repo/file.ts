import {api, unexpectedReport} from "./base";

// @ts-ignore
import {ArrayBuffer as SparkMD5ArrayBuffer} from 'spark-md5';

const IMAGE_BASE_URL = 'https://e-learn.sgp1.cdn.digitaloceanspaces.com/'; // 👈 替换为你的 CDN 域名

const readChunk = (blob: Blob): Promise<ArrayBuffer> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as ArrayBuffer);
        reader.onerror = reject;
        reader.readAsArrayBuffer(blob);
    });

export const calculateFileMd5 = async (file: File): Promise<string> => {
    const chunkSize = 2 * 1024 * 1024;
    const totalChunks = Math.ceil(file.size / chunkSize);
    const spark = new SparkMD5ArrayBuffer(); // ✅ 正确写法

    for (let i = 0; i < totalChunks; i++) {
        const start = i * chunkSize;
        const end = Math.min(start + chunkSize, file.size);
        const chunk = file.slice(start, end);
        const buffer = await readChunk(chunk);
        spark.append(buffer);
    }

    return spark.end(); // 与 `md5 file.png` 一致
};

export const presign = async (data: any) => {
    try {
        return await api.post("/file/presign", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const finish = async (data: any) => {
    try {
        return await api.post("/file/finish", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const easy_upload = async (file: File): Promise<any> => {
    try {
        const fileId = await calculateFileMd5(file);
        const fileExt = file.name.split('.').pop() || 'jpg';

        const payload = {
            file_id: fileId,
            file_typ: 'Images',
            file_ext: fileExt,
        };

        const res: any = await presign(payload);
        let finalPath = res.data?.file_url;

        if (res?.data?.upload_url?.length > 0) {
            await fetch(res.data.upload_url[0], {
                method: 'PUT',
                body: file,
                headers: {
                    'Content-Type': file.type,
                    'x-amz-acl': 'public-read',
                },
            });

            const finishRes: any = await finish(payload);
            if (finishRes.code !== 0) {
                throw new Error(finishRes.message || '确认上传失败');
            }

            finalPath = finishRes.data?.file_url;
        }

        return {
            uid: fileId,
            name: file.name,
            status: 'done',
            url: IMAGE_BASE_URL + finalPath, // ⚠️ 相对路径
            response: {
                path: finalPath,
            },
        };
    } catch (e) {
        unexpectedReport();
        return null;
    }
};
