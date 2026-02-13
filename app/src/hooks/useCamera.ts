import { useState, useRef, useCallback } from 'react';

export interface CameraState {
  stream: MediaStream | null;
  isActive: boolean;
  error: string | null;
  photo: string | null;
}

export function useCamera() {
  const [state, setState] = useState<CameraState>({
    stream: null,
    isActive: false,
    error: null,
    photo: null
  });
  const videoRef = useRef<HTMLVideoElement>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      });
      
      setState({
        stream,
        isActive: true,
        error: null,
        photo: null
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setState(prev => ({
        ...prev,
        error: 'No se pudo acceder a la cámara. Asegúrate de dar permisos.'
      }));
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (state.stream) {
      state.stream.getTracks().forEach(track => track.stop());
    }
    setState(prev => ({
      ...prev,
      stream: null,
      isActive: false
    }));
  }, [state.stream]);

  const takePhoto = useCallback(() => {
    if (!videoRef.current) return null;
    
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    
    ctx.drawImage(video, 0, 0);
    const photo = canvas.toDataURL('image/jpeg', 0.9);
    
    setState(prev => ({
      ...prev,
      photo,
      isActive: false
    }));
    
    stopCamera();
    return photo;
  }, [stopCamera]);

  const resetPhoto = useCallback(() => {
    setState(prev => ({
      ...prev,
      photo: null
    }));
  }, []);

  return {
    ...state,
    videoRef,
    startCamera,
    stopCamera,
    takePhoto,
    resetPhoto
  };
}
