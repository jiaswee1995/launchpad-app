import TelegramBot from "node-telegram-bot-api";

// 多个 token（可以从环境变量或数据库里读取）
const tokens = [
    process.env.TELEGRAM_BOT_TOKEN!,
    process.env.TELEGRAM_BOT_TOKEN2!,
];

// 存储多个 bot 实例
const bots: TelegramBot[] = [];

let requests = Array.from({ length: 10 }).map((_, i) => ({
    id: 41220 + i,
    amount: `${100 + i * 10} MYR`,
    user: `USER_${i}`,
    bank: "Maybank",
    account: `16423047${i}`,
    status: "⏳ 待审核",
}));

// 渲染主列表
function renderList() {
    const text =
        "<b>出款请求列表</b>\n<pre>" +
        "编号     金额       用户名       状态\n" +
        requests
            .map(
                (r) =>
                    `${r.id.toString().padEnd(8)}${r.amount.padEnd(10)}${r.user.padEnd(
                        12
                    )}${r.status}`
            )
            .join("\n") +
        "</pre>";

    const buttons = requests.map((r) => [
        { text: `🔎 查看 #${r.id}`, callback_data: `detail_${r.id}` },
    ]);

    return { text, buttons };
}

// 渲染详情页
function renderDetail(id: number) {
    const r = requests.find((x) => x.id === id)!;

    const text = `
<b>出款请求详情</b>
编号: ${r.id}
金额: ${r.amount}
用户: ${r.user}
银行: ${r.bank}
账号: ${r.account}
状态: ${r.status}
`;

    const buttons = [
        [
            { text: "✅ 审核", callback_data: `approve_${r.id}` },
            { text: "❌ 拒绝", callback_data: `reject_${r.id}` },
        ],
        [{ text: "⬅️ 返回列表", callback_data: `backtolist` }],
    ];

    return { text, buttons };
}

for (const token of tokens) {
    const bot = new TelegramBot(token, { polling: true });
    bots.push(bot);

    // 启动命令
    bot.onText(/\/list/, async (msg) => {
        const chatId = msg.chat.id;
        console.log(chatId)
        const { text, buttons } = renderList();

        await bot.sendMessage(chatId, text, {
            parse_mode: "HTML",
            reply_markup: { inline_keyboard: buttons },
        });
    });

// 回调处理
    bot.on("callback_query", async (query) => {
        const msg = query.message!;
        const data = query.data!;

        // 查看详情
        if (data.startsWith("detail_")) {
            const id = Number(data.split("_")[1]);
            const { text, buttons } = renderDetail(id);

            await bot.editMessageText(text, {
                chat_id: msg.chat.id,
                message_id: msg.message_id,
                parse_mode: "HTML",
                reply_markup: { inline_keyboard: buttons },
            }).catch((e) => {
                if (
                    e.response?.body?.description === "Bad Request: message to edit not found"
                ) {
                    console.log("⚠️ 要编辑的消息不存在，忽略");
                } else {
                    console.error("编辑消息失败:", e);
                }
            });;
        }

        // 审核 / 拒绝
        if (data.startsWith("approve_") || data.startsWith("reject_")) {
            const [action, idStr] = data.split("_");
            const id = Number(idStr);

            requests = requests.map((r) =>
                r.id === id
                    ? { ...r, status: action === "approve" ? "✅ 已通过" : "❌ 已拒绝" }
                    : r
            );

            // 审核后依然停留在详情页
            const { text, buttons } = renderDetail(id);
            await bot.editMessageText(text, {
                chat_id: msg.chat.id,
                message_id: msg.message_id,
                parse_mode: "HTML",
                reply_markup: { inline_keyboard: buttons },
            }).catch((e) => {
                if (
                    e.response?.body?.description === "Bad Request: message to edit not found"
                ) {
                    console.log("⚠️ 要编辑的消息不存在，忽略");
                } else {
                    console.error("编辑消息失败:", e);
                }
            });;
        }

        // 返回列表
        if (data === "backtolist") {
            const { text, buttons } = renderList();
            await bot.editMessageText(text, {
                chat_id: msg.chat.id,
                message_id: msg.message_id,
                parse_mode: "HTML",
                reply_markup: { inline_keyboard: buttons },
            }).catch((e) => {
                if (
                    e.response?.body?.description === "Bad Request: message to edit not found"
                ) {
                    console.log("⚠️ 要编辑的消息不存在，忽略");
                } else {
                    console.error("编辑消息失败:", e);
                }
            });;
        }
    });

    let requests = [
        { id: 41220, amount: "1220 MYR", user: "MD SHORIFUL SHORIFUL SHORIFUL", status: "⏳ 待审核" },
        { id: 41221, amount: "530 MYR", user: "JOHN DOE", status: "⏳ 待审核" },
        { id: 41222, amount: "880 MYR", user: "ALI  BIN BIN BIN", status: "⏳ 待审核" },
    ];

    // 格式化表格文本（用 <pre> 确保等宽对齐）
    const text =
        "<b>出款请求列表</b>\n" +
        "<pre>" +
        "编号     金额       用户名        状态\n" +
        requests
            .map(
                (r) =>
                    `${r.id.toString().padEnd(8)}${r.amount.padEnd(10)}${r.user.padEnd(12)}${r.status}`
            )
            .join("\n") +
        "</pre>";
    // 给每个 bot 绑定逻辑
    bot.onText(/\/start/, async (msg) => {
        const chatId = msg.chat.id;
        for (let i = 0; i < 20; i++) {
            try {
                await bot.sendMessage(
                    chatId,
                    text,
                    {
                        parse_mode: "HTML",
                        reply_markup: {
                            inline_keyboard: requests.map((r) => [
                                {text: `✅ 审核 #${r.id}`, callback_data: `approve_${r.id}`},
                                {text: `❌ 拒绝 #${r.id}`, callback_data: `reject_${r.id}`},
                            ]),
                        },
                    });
                // await sleep(1000); // 每次发完延迟 1 秒
            } catch (e) {
                console.log("发送失败:", e);
            }
        }
    });

    bot.onText(/\/menu/, (msg) => {
        const chatId = msg.chat.id;
        bot.sendMessage(chatId, "请选择一个操作：", {
            reply_markup: {
                inline_keyboard: [
                    [{ text: "网站", url: "https://example.com" }],
                    [{ text: "获取帮助", callback_data: "help" }],
                ],
            },
        });
    });

    bot.on("callback_query", (callbackQuery) => {
        const msg = callbackQuery.message!;
        const data = callbackQuery.data;
        if (data === "help") {
            bot.sendMessage(msg.chat.id, `📖 帮助信息（来自 bot ${token.slice(0, 10)}...）`);
        }
    });

    console.log(`✅ Bot started with token ${token.slice(0, 10)}...`);
}
