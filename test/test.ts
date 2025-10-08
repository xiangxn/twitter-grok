function cleanBrokenJson(input: string): string {
    return input.replace(/([",])\s*\[\]\([^)]*\)/g, '$1');
}

function parseJson(input: string): string {
    try {
        return JSON.parse(input)
    } catch {
        input = cleanBrokenJson(input)
        return parseJson(input)
    }
}

const raw = `{
  "hot_word": "被套",
  "meme_characteristics": [
    {
      "name": "Virality",
      "score": 4,
      "evidence": "在X平台上搜索'被套'，发现其提及频率较低，主要出现在金融投资语境（如股市或加密货币中的'被套牢'），与幽默或讽刺内容的关联有限。部分帖子涉及投资失败的调侃，但未见广泛转发或病毒式传播。未发现KOL（关键意见领袖）推动相关内容。",
      "comment": "传播性较低，'被套'更多是技术性术语，缺乏引发大规模社交媒体热议的幽默或投机情绪。"
    },
    {
      "name": "Community Engagement",
      "score": 3,
      "evidence": "未发现围绕'被套'的活跃社区或生成大量梗图、表情包、短视频等内容。X平台上相关讨论零散，多为个人投资者抱怨或分享经验，缺乏组织化的社区互动。未见Reddit、Telegram或Discord上有以'被套'为主题的专门群体。",
      "comment": "社区参与度低，缺乏围绕该词的持续内容创作或互动，未能形成meme所需的社区驱动力。"
    },
    {
      "name": "Cultural Relevance",
      "score": 5,
      "evidence": "'被套'在中文投资文化中有一定共鸣，常用于描述股票或加密货币投资失败被'套牢'的情景，与'韭菜'等词有一定关联。但其文化关联局限于投资圈，未与更广泛的流行文化、事件或人物挂钩，未能引发跨圈层共鸣。",
      "comment": "文化关联中等，局限于特定投资群体，缺乏更广泛的流行文化符号或事件支持。"
    },
    {
      "name": "Ephemerality/Burstiness",
      "score": 6,
      "evidence": "'被套'的讨论通常与市场波动相关，特别是在股市或加密货币价格剧烈变化时提及频率略增，具有一定短期爆发性。但其话题持续性较弱，未见类似meme币（如Dogecoin）那样的短期热潮。",
      "comment": "具有一定的短期爆发性，但未能形成类似meme的快速崛起和消退模式。"
    },
    {
      "name": "Humor/Satire",
      "score": 4,
      "evidence": "'被套'在部分X帖子中被用于自嘲或调侃投资失败（如'又被套了，割肉还是等解套？'），但幽默性较弱，缺乏辨识度高的符号（如吉祥物或表情包）。未见其被广泛用于讽刺或搞笑语境。",
      "comment": "幽默和讽刺性有限，未能形成独特的meme符号或幽默叙事。"
    }
  ],
  "meme_coin_potential": {
    "analysis": "目前未发现以'被套'为主题的meme币项目。'被套'作为一个投资术语，理论上可被用于创建讽刺性meme币，类似'PWEASE'或'FreeDum Fighters'利用幽默和文化讽刺吸引投资者。然而，其文化关联和幽默性不足，可能难以支撑一个成功的meme币项目。市场风险方面，meme币普遍具有高波动性和投机性，任何基于'被套'的meme币可能面临快速炒作后崩盘的风险。",[](https://www.bitrue.com/blog/what-is-pwease-meme-coin)[](https://www.onesafe.io/blog/meme-coins-crypto-banking-financial-frontier)
    "comment": "meme币潜力较低，缺乏独特的文化符号和社区基础。若开发新项目，需增强幽默性和社区参与度。"
  },
  "overall_score": 48,
  "summary": "'被套'作为一个金融投资术语，在X平台和其他社交媒体上的meme特性较弱。其传播性和社区参与度低，文化关联局限于投资圈，幽默和讽刺性不足以支撑病毒式传播。虽然在市场波动时具有一定短期爆发性，但整体缺乏形成meme或meme币所需的社区驱动和文化共鸣。作为meme币的潜力较低，难以与Dogecoin、Shiba Inu等成功案例竞争。投资相关meme币需谨慎，注意高波动性和潜在的'泵抛'风险。",
  "recommendations": [
    "持续监控X平台上'被套'相关讨论，观察是否因市场事件（如加密货币暴跌）引发新的幽默或讽刺内容。",
    "若考虑开发'被套'主题meme币，需设计独特的吉祥物或叙事（如讽刺投资失败的卡通形象），并在Telegram或Discord上建立活跃社区。",
    "提醒用户：meme币投资风险极高，需进行充分尽职调查（DYOR），避免因FOMO（错失恐惧）盲目入场。[](https://www.bitrue.com/blog/what-is-pwease-meme-coin)"[](https://m.economictimes.com/markets/cryptocurrency/meme-coins-whether-to-invest-or-not/amp_articleshow/109475847.cms)
  ]
}`;

try {
    const json = parseJson(raw);
    console.log(json);
} catch (e) {
    console.error("JSON解析失败", e);
}