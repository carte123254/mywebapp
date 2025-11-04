import React, { useState, useRef, useEffect, useCallback } from 'react';
import { XIcon, CameraIcon } from '../../constants';

interface CameraCaptureModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCapture: (base64Image: string, mimeType: string) => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({ isOpen, onClose, onCapture }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [error, setError] = useState<string | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [render, setRender] = useState(isOpen);
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setRender(true);
            const timer = setTimeout(() => setShow(true), 10);
            return () => clearTimeout(timer);
        } else {
            setShow(false);
            const timer = setTimeout(() => setRender(false), 300); // Animation duration
            return () => clearTimeout(timer);
        }
    }, [isOpen]);


    const stopStream = useCallback(() => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    }, [stream]);

    const handleClose = useCallback(() => {
        stopStream();
        onClose();
    }, [stopStream, onClose]);

    useEffect(() => {
        if (isOpen) {
            const startCamera = async () => {
                try {
                    const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                    if (videoRef.current) {
                        videoRef.current.srcObject = mediaStream;
                        setStream(mediaStream);
                    }
                } catch (err) {
                    console.error("Camera access denied:", err);
                    setError("Camera access was denied. Please enable it in your browser settings.");
                }
            };
            startCamera();
        } else {
            stopStream();
        }
        
        return () => {
           stopStream();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            if(context){
                context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
                const mimeType = 'image/jpeg';
                const dataUrl = canvas.toDataURL(mimeType, 0.9);
                const base64Data = dataUrl.split(',')[1];
                onCapture(base64Data, mimeType);
                handleClose();
            }
        }
    };

    if (!render) return null;

    return (
        <div className={`fixed inset-0 bg-black z-50 flex flex-col items-center justify-center transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0'}`}>
            <video ref={videoRef} autoPlay playsInline className="absolute top-0 left-0 w-full h-full object-cover"></video>
            <canvas ref={canvasRef} className="hidden"></canvas>
            
            {/* Viewfinder overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="relative w-[calc(100%-4rem)] h-[60%]">
                     <div className="absolute inset-0" style={{ boxShadow: '0 0 0 9999px rgba(0,0,0,0.7)' }}></div>
                    <div className="absolute inset-0">
                        {/* Corner brackets */}
                        <div className="absolute -top-1 -left-1 w-10 h-10 border-t-4 border-l-4 border-white rounded-tl-xl"></div>
                        <div className="absolute -top-1 -right-1 w-10 h-10 border-t-4 border-r-4 border-white rounded-tr-xl"></div>
                        <div className="absolute -bottom-1 -left-1 w-10 h-10 border-b-4 border-l-4 border-white rounded-bl-xl"></div>
                        <div className="absolute -bottom-1 -right-1 w-10 h-10 border-b-4 border-r-4 border-white rounded-br-xl"></div>
                    </div>
                </div>
            </div>

            {error && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-500/80 text-white p-4 rounded-lg z-10">{error}</div>}

            <button onClick={handleClose} className="absolute top-5 right-5 bg-black/50 p-2 rounded-full text-white z-20 transition-transform hover:scale-110">
                <XIcon className="w-8 h-8" />
            </button>

            <div className="absolute bottom-10 flex justify-center w-full z-20">
                 <button
                    onClick={handleCapture}
                    className="w-20 h-20 rounded-full border-4 border-white/50 bg-transparent flex items-center justify-center transition hover:border-white active:scale-95"
                    aria-label="Capture photo"
                >
                    <div className="w-16 h-16 rounded-full bg-white"></div>
                </button>
            </div>
        </div>
    );
};