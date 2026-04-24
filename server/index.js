import express from 'express';
import cors from 'cors';
import ytdl from '@distube/ytdl-core';
import ytdlp from 'yt-dlp-exec';
const exec = ytdlp;
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// YouTube Metadata Handler
app.get('/api/info', async (req, res) => {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    try {
        if (ytdl.validateURL(url)) {
            const info = await ytdl.getInfo(url);
            const formats = ytdl.filterFormats(info.formats, 'videoandaudio');
            
            res.json({
                platform: 'youtube',
                title: info.videoDetails.title,
                thumbnail: info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 1].url,
                author: info.videoDetails.author.name,
                duration: info.videoDetails.lengthSeconds,
                formats: formats.map(f => ({
                    quality: f.qualityLabel,
                    extension: f.container,
                    url: f.url,
                    hasAudio: f.hasAudio,
                    hasVideo: f.hasVideo
                }))
            });
        } else if (url.includes('instagram.com')) {
            // Instagram using yt-dlp-exec to get JSON info
            const info = await exec(url, {
                dumpSingleJson: true,
                noCheckCertificates: true,
                noWarnings: true,
                preferFreeFormats: true,
            });
            
            res.json({
                platform: 'instagram',
                title: info.title || 'Instagram Video',
                thumbnail: info.thumbnail,
                author: info.uploader || 'Instagram User',
                duration: info.duration || 0,
                formats: [{
                    quality: 'HD',
                    extension: 'mp4',
                    url: info.url
                }]
            });
        } else {
            res.status(400).json({ error: 'Unsupported platform. Only YouTube and Instagram are supported.' });
        }
    } catch (error) {
        console.error('Info Error:', error);
        res.status(500).json({ error: 'Failed to fetch video information: ' + error.message });
    }
});

// Proxy Download for Instagram (to avoid CORS/hotlinking issues)
app.get('/api/download-proxy', async (req, res) => {
    const { url, filename } = req.query;
    if (!url) return res.status(400).send('URL required');

    try {
        const response = await fetch(url);
        const contentType = response.headers.get('content-type');
        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Disposition', `attachment; filename="${filename || 'video'}.mp4"`);
        
        const arrayBuffer = await response.arrayBuffer();
        res.send(Buffer.from(arrayBuffer));
    } catch (error) {
        res.status(500).send('Download failed: ' + error.message);
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
