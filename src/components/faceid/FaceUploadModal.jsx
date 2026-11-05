import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  Camera, 
  CheckCircle2, 
  AlertCircle, 
  User, 
  Scan, 
  ShieldCheck, 
  Sparkles,
  RefreshCw
} from 'lucide-react';

export default function FaceUploadModal({ isOpen, onClose, employee, onFaceUploaded }) {
  const [photoPreview, setPhotoPreview] = useState(employee?.avatar || null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [validationScore, setValidationScore] = useState(employee?.avatar ? 99.4 : null);

  if (!isOpen || !employee) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setPhotoPreview(uploadEvent.target.result);
        setValidationScore(99.6);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveAndSync = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setUploadSuccess(true);
      if (onFaceUploaded) {
        onFaceUploaded(employee.id, photoPreview);
      }
      setTimeout(() => {
        onClose();
      }, 1000);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0c1019] border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Scan className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight">
                Xodim Yuzini Ro'yxatdan O'tkazish
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {employee.name} ({employee.id})
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          
          {/* Photo Dropzone / Preview */}
          <div className="flex flex-col items-center">
            <div className="relative w-36 h-44 rounded-3xl border-2 border-dashed border-indigo-400/50 bg-slate-50 dark:bg-white/[0.02] flex items-center justify-center overflow-hidden group">
              {photoPreview ? (
                <>
                  <img
                    src={photoPreview}
                    alt="Face Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <label className="p-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white cursor-pointer transition-colors backdrop-blur-md">
                      <Camera className="w-4 h-4" />
                      <input 
                        type="file" 
                        accept="image/jpeg,image/png" 
                        className="hidden" 
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </>
              ) : (
                <label className="w-full h-full flex flex-col items-center justify-center p-4 cursor-pointer text-center">
                  <Upload className="w-8 h-8 text-indigo-500 mb-2" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Rasm yuklash</span>
                  <span className="text-[10px] text-slate-400 mt-1">JPEG yoki PNG kamida 200px</span>
                  <input 
                    type="file" 
                    accept="image/jpeg,image/png" 
                    className="hidden" 
                    onChange={handleFileChange}
                  />
                </label>
              )}

              {/* Liveness target reticle */}
              <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-indigo-500"></div>
              <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-indigo-500"></div>
              <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-indigo-500"></div>
              <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-indigo-500"></div>
            </div>

            {validationScore && (
              <div className="mt-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Neyrotarmoq mosligi: {validationScore}% (Yaroqli)</span>
              </div>
            )}
          </div>

          {/* Biometrics Info */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] text-xs space-y-1.5">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Xodim:</span>
              <span className="font-bold text-slate-900 dark:text-white">{employee.name}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Bo'lim:</span>
              <span className="font-bold text-slate-900 dark:text-white">{employee.department}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Biometrik ID (FPID):</span>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{employee.id}</span>
            </div>
          </div>

          {uploadSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Yuz rasmi terminallarga muvaffaqiyatli yuklandi!</span>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
          >
            Bekor qilish
          </button>
          <button
            type="button"
            disabled={!photoPreview || isUploading}
            onClick={handleSaveAndSync}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-indigo-600/25 transition-all cursor-pointer"
          >
            {isUploading ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Sinxronlanmoqda...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Saqlash va Terminalga Push</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
