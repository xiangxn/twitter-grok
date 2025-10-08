import dotenv from 'dotenv';
const result = dotenv.config();
if (result.error) {
    console.error('Failed to load .env file:', result.error);
}
console.log('Loaded env:', process.env.PROXY_URL);

import { Scraper } from "agent-twitter-client"
import { ProxyAgent, setGlobalDispatcher } from 'undici';
import fs from 'fs';
import { Cookie } from 'tough-cookie'
import { cycleTLSFetch, cycleTLSExit } from './cycletls-fetch';


const proxyUrl = process.env.PROXY_URL;

let agent: any;

if (proxyUrl) {
    // Parse the proxy URL
    const url = new URL(proxyUrl);
    const username = url.username;
    const password = url.password;

    // Strip auth from URL if present
    url.username = '';
    url.password = '';

    const agentOptions: any = {
        uri: url.toString(),
        requestTls: {
            rejectUnauthorized: false,
        },
    };

    // Add Basic auth if credentials exist
    if (username && password) {
        agentOptions.token = `Basic ${Buffer.from(
            `${username}:${password}`,
        ).toString('base64')}`;
    }

    // console.log(agentOptions)

    agent = new ProxyAgent(agentOptions);

    setGlobalDispatcher(agent)
}

function readCookies() {
    let cookiesArray
    if (!fs.existsSync('./cookies.json')) {
        console.error(
            'cookies.json not found, using password auth - this is NOT recommended!',
        );
    } else {
        try {
            const cookiesText = fs.readFileSync('./cookies.json', 'utf8');
            cookiesArray = JSON.parse(cookiesText);
        } catch (e) {
            console.error('Error parsing cookies.json', e);
        }
    }
    if (cookiesArray) {
        cookiesArray = cookiesArray.map((item: any) => Cookie.fromJSON(item)!)
    }
    return cookiesArray
}
const prompt = `指令：
请分析词语:"{Keywords}"是否具有Meme特性，并评估其作为Meme或Meme币的潜力。热词为：[用户提供的热词]。按照以下标准和流程进行分析，并以结构化数据格式返回结果，包括对每项标准的评分（1-10分，10为最高）以及总体评分（1-100分，综合考量）。
分析Meme特性的标准：  
传播性（Virality）：热词是否在X平台或其他社交媒体上被广泛转发、提及？是否与幽默、讽刺或投机情绪相关？  

社区参与（Community Engagement）：是否有活跃社区围绕热词生成内容（如梗图、表情包、短视频）？社区规模和互动频率如何？  

文化关联（Cultural Relevance）：热词是否与流行文化、事件或人物挂钩，容易引发共鸣或记忆？  

短暂性/爆发性（Ephemerality/Burstiness）：热词是否具有短期爆发的特征，而不是长期稳定的讨论？  

幽默或讽刺性（Humor/Satire）：热词是否常用于搞笑、调侃或反讽语境？是否有辨识度高的符号（如吉祥物、表情包）？

分析流程：  
数据收集：搜索热词在X平台上的提及频率、相关帖子内容、用户情绪，以及是否有KOL（关键意见领袖）参与。结合其他可信来源（如链上数据、新闻）验证信息。  

特性评估：针对每项Meme特性标准，分析热词的表现，提供具体证据（如X帖子、社区活动）。  

Meme币潜力（若适用）：如果热词与加密货币相关，评估是否已有Meme币项目引用，或是否可能催生新项目。考虑价格波动、社区规模和市场风险。  

评分与总结：为每项标准打分（1-10分），并计算总体评分（1-100分，权重可根据重要性调整，例如传播性30%、社区参与25%、文化关联20%、短暂性15%、幽默性10%）。总结热词的Meme特性强弱及潜力。

输出格式：
以JSON格式返回，包含以下字段：  
hot_word：分析的热词  

meme_characteristics：每项Meme特性的分析结果，包括：  
name：特性名称  

score：评分（1-10）  

evidence：支持评分的证据或观察  

comment：简要评价

overall_score：总体评分（1-100）  

summary：热词Meme特性的总体总结及潜力分析  

recommendations：后续观察或行动建议（如关注社区动态、验证链上数据）

注意事项：  
如果数据不足，说明局限性并提供合理推测，但避免捏造信息。  

如果热词涉及Meme币，提醒用户注意投资风险。  

保持分析客观，引用X平台或其他来源的真实数据。

`

function getJson(test: string) {
    const match = test.match(/```json\s*([\s\S]*?)\s*```/)
    if (match) {
        try {
            return JSON.parse(match[1])
        } catch (e) {
            console.log(match[1], e)
        }

    }
    return {}
}

function cleanBrokenJson(input: string): string {
    return input.replace(/([",])\s*\[\]\([^)]*\)/g, '$1');
}

function parseJson(input: string): string {
    if (typeof input === "object") return input
    try {
        return JSON.parse(input)
    } catch {
        input = cleanBrokenJson(input)
        return parseJson(input)
    }
}

function preProcTweets(datas: any[]) {
    const resTweets = []
    for (const data of datas) {
        let item
        if (data.legacy) {
            item = data.legacy
        } else if (data.tweet && data.tweet.legacy) {
            item = data.tweet.legacy
        }
        if (item) {
            let length = item.lang === "zh" ? 140 : 280
            if (item.full_text.length <= length && item.full_text !== "") {
                resTweets.push({ tweet_id: item.id_str, twitter_id: item.user_id_str, content: item.full_text })
            }
        }
    }
    return resTweets
}

async function getFollowingText(scraper: Scraper) {
    let res = await scraper.fetchFollowingTimeline(50, [])
    res = preProcTweets(res)
    return res.map((v) => v.content).join("\n")
}

async function getParticiple(scraper: Scraper, str: string) {
    let result = await scraper.grokChat({
        messages: [{
            role: 'user', content: `[${str}]
            对以上内容分词,包括中文英文,并找出最具meme特性的词和短语,要求:排除掉表情符号,排除掉机构名,最后将词语以一个数组的形式给我。` }],
    })
    return getJson(result.message)
}

async function main() {
    const scraper = new Scraper({
        fetch: cycleTLSFetch,
        // transform: {
        //     request: (input, init) => {
        //         if (agent) {
        //             return [input, { ...init, dispatcher: agent }];
        //         }
        //         return [input, init];
        //     },
        // },
    });
    let login = await scraper.isLoggedIn()
    if (!login) {
        let cookies = readCookies()
        if (cookies) {
            await scraper.setCookies(cookies)
        } else {
            await scraper.login(process.env.TWITTER_USERNAME!, process.env.TWITTER_PASSWORD!, process.env.TWITTER_EMAIL)
        }
        login = await scraper.isLoggedIn()
        if (login) {
            cookies = await scraper.getCookies()
            fs.writeFileSync("./cookies.json", JSON.stringify(cookies))
        }
    }
    console.log("login twitter:", login)

    const str = await getFollowingText(scraper)
    console.log("str:", str)
    const words = await getParticiple(scraper, str)
    console.log("words", words)

    // // const trends = await scraper.getTrends();
    // // console.log("trends:", trends)

    let index = Math.floor(Math.random() * words.length)
    console.log("word:", words[index])
    let Keywords = prompt.replace("{Keywords}", words[index])
    let result = await scraper.grokChat({
        messages: [{ role: 'user', content: Keywords }],
    })
    console.log(parseJson(getJson(result.message)))
    cycleTLSExit();
}


main()
