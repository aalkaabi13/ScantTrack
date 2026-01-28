
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppData } from '../types';

// Extend Window interface for the native BarcodeDetector API
declare global {
  interface Window {
    BarcodeDetector: any;
  }
}

interface ScanScreenProps {
  data: AppData;
}

const ScanScreen: React.FC<ScanScreenProps> = ({ data }) => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [manualInput, setManualInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const isAr = data.settings?.language === 'ar';

  useEffect(() => {
    let stream: MediaStream | null = null;
    let detectionInterval: number;
    let isMounted = true;

    const startCamera = async () => {
      // Check for native BarcodeDetector support
      if (!('BarcodeDetector' in window)) {
        setError(isAr 
          ? "متصفحك لا يدعم خاصية مسح الباركود المتطورة. يرجى استخدام متصفح حديث." 
          : "Your browser does not support the advanced Barcode Detection API. Please use a modern mobile browser.");
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });

        if (videoRef.current && isMounted) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraActive(true);
          initDetection();
        }
      } catch (err) {
        console.error("Camera access error:", err);
        setError(isAr 
          ? "الكاميرا غير متوفرة أو تم رفض الإذن." 
          : "Camera unavailable or access denied.");
      }
    };

    const initDetection = () => {
      // Configure detector for all common 1D and 2D formats
      const barcodeDetector = new window.BarcodeDetector({
        formats: [
          'qr_code', 
          'code_128', 
          'code_39', 
          'code_93', 
          'codabar', 
          'data_matrix', 
          'ean_13', 
          'ean_8', 
          'itf', 
          'pdf417', 
          'upc_a', 
          'upc_e'
        ]
      });

      const detect = async () => {
        if (!isMounted || isProcessing) return;
        
        if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
          try {
            const barcodes = await barcodeDetector.detect(videoRef.current);
            if (barcodes.length > 0) {
              handleDetected(barcodes[0].rawValue);
              return;
            }
          } catch (e) {
            console.error("Detection error:", e);
          }
        }
        detectionInterval = window.requestAnimationFrame(detect);
      };

      detectionInterval = window.requestAnimationFrame(detect);
    };

    startCamera();

    return () => {
      isMounted = false;
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      cancelAnimationFrame(detectionInterval);
    };
  }, [isProcessing, isAr]);

  const handleDetected = (code: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    
    // Haptic feedback
    if (window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(150);
    }
    
    // Search for existing item
    const item = data.items.find(i => i.barcode === code || i.serialNumber === code);
    if (item) {
      navigate(`/items/${item.id}`);
    } else {
      navigate(`/items/new?barcode=${encodeURIComponent(code)}`);
    }
  };

  const handleManualLookup = () => {
    if (!manualInput.trim()) return;
    handleDetected(manualInput.trim());
  };

  return (
    <div className="fixed inset-0 bg-black z-[100] flex flex-col">
      {/* Header Controls */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20">
        <button 
          onClick={() => navigate(-1)}
          className="w-12 h-12 bg-white/10 backdrop-blur-xl text-white rounded-2xl flex items-center justify-center active:scale-90 transition-transform"
        >
          <i className={`fa-solid ${isAr ? 'fa-chevron-right' : 'fa-chevron-left'} text-lg`}></i>
        </button>
        <div className="px-5 py-2 bg-white/10 backdrop-blur-xl rounded-full border border-white/20">
          <p className="text-white text-[10px] font-black uppercase tracking-[0.2em]">
            {isAr ? 'مسح الباركود' : 'Omni Scanner'}
          </p>
        </div>
        <div className="w-12"></div>
      </div>

      {/* Viewport */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center bg-slate-950">
        <video 
          ref={videoRef}
          playsInline 
          muted
          autoPlay
          className={`w-full h-full object-cover transition-opacity duration-700 ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
        />
        
        {cameraActive && !error && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-72 h-48 relative border-2 border-white/20 rounded-3xl">
               {/* Animated Scan Line */}
               <div className="absolute top-0 left-2 right-2 h-0.5 bg-blue-500 shadow-[0_0_15px_rgba(37,99,235,1)] animate-[scanLine_2.5s_ease-in-out_infinite]"></div>
               
               {/* Corner Accents */}
               <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-2xl"></div>
               <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-2xl"></div>
               <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-2xl"></div>
               <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-2xl"></div>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-10 bg-slate-900/95 backdrop-blur-lg">
            <div className="text-white text-center space-y-6 max-w-xs">
               <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto text-rose-500">
                  <i className="fa-solid fa-triangle-exclamation text-4xl"></i>
               </div>
               <div className="space-y-2">
                 <p className="font-black text-xl tracking-tight">{isAr ? 'خطأ في المتصفح' : 'Capability Error'}</p>
                 <p className="text-slate-400 text-sm leading-relaxed">{error}</p>
               </div>
               <button 
                onClick={() => window.location.reload()} 
                className="w-full py-4 bg-blue-600 rounded-2xl text-sm font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
               >
                 {isAr ? 'إعادة المحاولة' : 'Retry'}
               </button>
            </div>
          </div>
        )}
      </div>

      {/* Manual Input Panel */}
      <div className="bg-white px-6 pt-10 pb-12 rounded-t-[3rem] -mt-10 space-y-6 z-10 shadow-[0_-10px_40px_rgba(0,0,0,0.3)]">
        <div className="text-center space-y-1">
            <h2 className="text-slate-900 font-black text-xl tracking-tight">
              {isProcessing ? (isAr ? 'جاري المعالجة...' : 'Processing...') : (isAr ? 'ضع الرمز في الإطار' : 'Scanning Nodes')}
            </h2>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              {isAr ? 'يدعم جميع أنواع الباركود و QR' : 'Supports all 1D Barcodes & QR Codes'}
            </p>
        </div>

        <div className={`flex items-center bg-slate-50 rounded-2xl p-1 border border-slate-200 focus-within:border-blue-600 transition-colors ${isAr ? 'flex-row-reverse' : ''}`}>
            <input 
                type="text" 
                placeholder={isAr ? "أدخل الرقم يدوياً" : "Manual Serial Entry"}
                className="flex-1 bg-transparent border-none text-slate-900 px-5 py-4 rounded-xl text-sm font-bold outline-none placeholder:text-slate-300"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleManualLookup()}
            />
            <button 
                onClick={handleManualLookup}
                className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center active:scale-90 transition-transform shadow-md"
            >
                <i className={`fa-solid ${isAr ? 'fa-arrow-left' : 'fa-arrow-right'} rtl:rotate-180`}></i>
            </button>
        </div>
      </div>

      <style>{`
        @keyframes scanLine {
          0% { top: 0%; opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default ScanScreen;
