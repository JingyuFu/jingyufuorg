// api/steam.js
// Vercel Serverless Function - Steam API Proxy

export default async function handler(req, res) {
    // 允许CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle OPTIONS request
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // 只允许GET请求
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // 密钥只从服务端环境变量读取。公开的 Steam ID 可以用环境变量覆盖。
    const STEAM_API_KEY = process.env.STEAM_API_KEY?.trim();
    const STEAM_ID = process.env.STEAM_ID || '76561198313678147';

    // 获取请求的endpoint
    const { endpoint } = req.query;

    if (!endpoint) {
        return res.status(400).json({ error: 'Missing endpoint parameter' });
    }

    if (!['profile','level','games','recent'].includes(endpoint)) {
        return res.status(400).json({ error: 'Invalid endpoint' });
    }
    if (!STEAM_API_KEY) {
        return res.status(503).json({ error: 'Steam API key not configured' });
    }

    // 构建Steam API URL
    let steamUrl;

    switch(endpoint) {
        case 'profile':
            steamUrl = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${STEAM_API_KEY}&steamids=${STEAM_ID}`;
            break;
        case 'level':
            steamUrl = `https://api.steampowered.com/IPlayerService/GetSteamLevel/v1/?key=${STEAM_API_KEY}&steamid=${STEAM_ID}`;
            break;
        case 'games':
            steamUrl = `https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${STEAM_API_KEY}&steamid=${STEAM_ID}&include_appinfo=true&format=json`;
            break;
        case 'recent':
            steamUrl = `https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v0001/?key=${STEAM_API_KEY}&steamid=${STEAM_ID}&count=50&format=json`;
            break;
    }

    try {
        // 调用Steam API
        const response = await fetch(steamUrl, { signal: AbortSignal.timeout(8000) });

        if (!response.ok) {
            throw new Error(`Steam API returned ${response.status}`);
        }

        const data = await response.json();

        // 返回数据
        return res.status(200).json(data);

    } catch {
        // 请求地址含有密钥，避免将异常中的 URL 传给浏览器或日志。
        return res.status(500).json({ error: 'Failed to fetch from Steam API' });
    }
}
