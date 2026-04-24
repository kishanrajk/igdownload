import React, { useState } from 'react';
import axios from 'axios';

const App = () => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoData, setVideoData] = useState(null);
  const [error, setError] = useState('');

  const fetchVideoInfo = async () => {
    if (!url) return;
    setLoading(true);
    setError('');
    setVideoData(null);

    try {
      const response = await axios.get(`http://localhost:5000/api/info?url=${encodeURIComponent(url)}`);
      setVideoData(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please check the URL.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (videoUrl, platform) => {
    if (platform === 'instagram') {
        window.open(`http://localhost:5000/api/download-proxy?url=${encodeURIComponent(videoUrl)}&filename=${encodeURIComponent(videoData.title)}`, '_blank');
    } else {
        window.open(videoUrl, '_blank');
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="container">
      <div className="bg-mesh"></div>
      
      <main className="glass-panel">
        <h1>Downflow</h1>
        <p className="subtitle">Premium YouTube & Instagram Video Downloader</p>

        <div className="input-group">
          <input
            type="text"
            className="url-input"
            placeholder="Paste YouTube or Instagram link here..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchVideoInfo()}
          />
          <button 
            className="fetch-btn" 
            onClick={fetchVideoInfo}
            disabled={loading || !url}
          >
            {loading ? <div className="loader"></div> : 'Fetch Video'}
          </button>
        </div>

        {error && <p style={{ color: '#ef4444', textAlign: 'center', marginBottom: '1rem' }}>{error}</p>}

        {videoData && (
          <div className="result-card">
            <div className="thumbnail-wrapper">
              <img src={videoData.thumbnail} alt={videoData.title} className="thumbnail" />
            </div>
            <div className="video-info">
              <h3>{videoData.title}</h3>
              <div className="video-meta">
                <span>{videoData.platform.toUpperCase()}</span>
                <span>•</span>
                <span>{videoData.author}</span>
                <span>•</span>
                <span>{formatDuration(videoData.duration)}</span>
              </div>
              
              <div className="quality-chips">
                {videoData.formats.map((format, idx) => (
                  <button 
                    key={idx} 
                    className="quality-chip active"
                    onClick={() => handleDownload(format.url, videoData.platform)}
                  >
                    Download {format.quality || format.extension}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {!videoData && !loading && (
          <div style={{ textAlign: 'center', opacity: 0.5, marginTop: '2rem' }}>
            <p>Paste a link to see video details and download options</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
