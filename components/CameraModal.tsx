
import React, { useRef, useEffect, useState } from 'react';
import { Icon, CameraIcon } from './icons';

interface CameraModalProps {
  onCapture: (imageDataUrl: string) => void;
  onClose: () => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' },
            audio: false 
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Erro ao acessar a câmera: ", err);
        setError("Não foi possível acessar a câmera. Verifique as permissões do seu navegador.");
      }
    };

    startCamera();

    return () => {
      // Cleanup: stop a câmera quando o componente é desmontado
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]); // A dependência em 'stream' garante que o cleanup rode quando stream muda.

  const handleCapture = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        onCapture(dataUrl);
      }
    }
  };

  return (
    <div>
        {error ? (
            <div className="text-center p-8 bg-red-500/10 text-red-500 rounded-lg">
                <p className="font-bold">Erro de Câmera</p>
                <p className="text-sm mt-2">{error}</p>
            </div>
        ) : (
            <div className="relative">
                <video ref={videoRef} autoPlay playsInline className="w-full h-auto rounded-lg bg-black" />
            </div>
        )}
      
      <div className="flex justify-center gap-4 pt-6 border-t border-zinc-200 dark:border-carbon-gray mt-6">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
        {!error && (
            <button
                type="button"
                onClick={handleCapture}
                className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors flex items-center gap-2"
            >
                <Icon className="w-5 h-5"><CameraIcon /></Icon>
                Capturar
            </button>
        )}
      </div>
    </div>
  );
};
