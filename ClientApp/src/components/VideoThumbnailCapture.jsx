import React, { useState } from "react";
import { Card, Progress, Button } from "antd";

export const VideoThumbnailCapture = ({ videoRef }) => {
  const [thumbnail, setThumbnail] = useState(null);
  const [allThumbnails, setAllThumbnails] = useState([]);
  const [progress, setProgress] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);

  const getVideoEl = () => {
    if (!videoRef || !videoRef.current) return null;
    if (!videoRef.current.player) return null;
    const videoTags = videoRef.current.player.el().getElementsByTagName('video');
    if (!videoTags || !videoTags[0]) return null;
    return videoTags[0];
  };

  // Lấy ảnh tại thời điểm hiện tại
  const captureCurrentThumbnail = () => {
    const videoEl = getVideoEl();
    if (!videoEl) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    setThumbnail(canvas.toDataURL('image/png'));
  };

  // Lấy toàn bộ ảnh (mỗi giây một ảnh), hiển thị dần
  const captureAllThumbnails = async () => {
    const videoEl = getVideoEl();
    if (!videoEl) return;
    const duration = Math.floor(videoEl.duration);
    setTotalFrames(duration + 1);
    setAllThumbnails([]);
    setProgress(0);
    const thumbnails = [];
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    for (let t = 0; t <= duration; t++) {
      await new Promise(resolve => {
        videoEl.currentTime = t;
        videoEl.onseeked = () => {
          ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
          thumbnails.push(canvas.toDataURL('image/png'));
          setAllThumbnails(thumbnails.slice());
          setProgress(t + 1);
          resolve();
        };
      });
    }
  };

  return (
    <Card title="Video Thumbnail Capture" style={{ marginTop: 24}}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button type="primary" onClick={captureCurrentThumbnail}>Lấy ảnh hiện tại</Button>
        <Button onClick={captureAllThumbnails}>Lấy toàn bộ ảnh</Button>
      </div>
      {thumbnail && (
        <div style={{ marginTop: 12 }}>
          <img src={thumbnail} alt="Thumbnail" style={{ maxWidth: 300, border: '1px solid #ccc' }} />
        </div>
      )}
      {totalFrames > 0 && (
        <div style={{ marginTop: 12 }}>
          <Progress percent={Math.round((progress / totalFrames) * 100)} format={() => `${progress}/${totalFrames} frames`} />
        </div>
      )}
      {allThumbnails.length > 0 && (
        <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {allThumbnails.map((img, idx) => (
            <img key={idx} src={img} alt={`Thumbnail ${idx}`} style={{ maxWidth: 120, border: '1px solid #ccc' }} />
          ))}
        </div>
      )}
    </Card>
  );
};
