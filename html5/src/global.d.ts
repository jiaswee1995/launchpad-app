declare module '*.css' {
    const content: { [className: string]: string };
    export default content;
}

interface ImportMetaEnv {
    readonly VITE_API_URL: string;
    // 其他你使用的环境变量也可以加进来
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
