import { useEffect, useRef, useCallback } from "react";

interface YouTubeAudioProps {
  videoId: string;
  isPlaying: boolean;
  onEnded?: () => void;
}

// Declaração global da API do YouTube
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: (() => void) | null;
  }
}

export function YouTubeAudio({ videoId, isPlaying, onEnded }: YouTubeAudioProps) {
  const playerRef = useRef<any>(null);
  const iframeContainerRef = useRef<HTMLDivElement>(null);
  const apiReadyRef = useRef(false);
  const playerReadyRef = useRef(false);
  const initCalledRef = useRef(false);

  const createPlayer = useCallback(() => {
    if (!iframeContainerRef.current || !apiReadyRef.current) return;

    playerRef.current = new window.YT.Player(iframeContainerRef.current, {
      height: "0",
      width: "0",
      videoId: videoId,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        loop: 0,
      },
      events: {
        onReady: () => {
          playerReadyRef.current = true;
          if (isPlaying) {
            try { playerRef.current?.playVideo(); } catch {}
          }
        },
        onStateChange: (event: any) => {
          // 0 = ended
          if (event.data === 0 && onEnded) {
            onEnded();
          }
        },
      },
    });
  }, [videoId, isPlaying, onEnded]);

  useEffect(() => {
    if (initCalledRef.current) return;
    initCalledRef.current = true;

    // Carregar API do YouTube se não estiver carregada
    if (!window.YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      const firstScript = document.getElementsByTagName("script")[0];
      firstScript?.parentNode?.insertBefore(tag, firstScript);

      window.onYouTubeIframeAPIReady = () => {
        apiReadyRef.current = true;
        createPlayer();
      };
    } else {
      apiReadyRef.current = true;
      createPlayer();
    }

    return () => {
      if (playerRef.current) {
        try { playerRef.current.stopVideo(); } catch {}
      }
    };
  }, [createPlayer]);

  useEffect(() => {
    if (playerReadyRef.current && playerRef.current) {
      try {
        if (isPlaying) {
          playerRef.current.playVideo();
        } else {
          playerRef.current.pauseVideo();
        }
      } catch {}
    }
  }, [isPlaying]);

  return (
    <div
      ref={iframeContainerRef}
      style={{
        position: "fixed",
        bottom: 0,
        right: 0,
        width: 0,
        height: 0,
        opacity: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: -1,
      }}
    />
  );
}

// Extrair videoId de URL do YouTube
export function getYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}