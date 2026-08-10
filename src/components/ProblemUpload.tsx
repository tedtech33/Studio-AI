import React, { useState, useRef } from 'react';
import { Upload, Camera, FileText, Sparkles, X, Image as ImageIcon, ArrowRight, HelpCircle } from 'lucide-react';
import { SAMPLE_PROBLEMS } from '../data/sampleProblems';
import { SampleProblem } from '../types';
import { KaTeXSnippet } from './KaTeXMath';

interface ProblemUploadProps {
  onAnalyze: (data: { imageBase64?: string; textPrompt?: string; subject: string }) => void;
  isLoading: boolean;
  subject: string;
  onSelectSubject: (subject: string) => void;
}

export const ProblemUpload: React.FC<ProblemUploadProps> = ({
  onAnalyze,
  isLoading,
  subject,
  onSelectSubject,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle image file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle Drag & Drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  // Start Camera
  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      alert('Could not access camera. Please make sure camera permissions are granted.');
      setIsCameraActive(false);
    }
  };

  const captureCameraPhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImagePreview(dataUrl);
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }
    setIsCameraActive(false);
  };

  // Insert math LaTeX snippets into text input
  const insertMathSnippet = (snippet: string) => {
    setTextInput((prev) => prev + snippet);
  };

  // Handle form submission
  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!imagePreview && !textInput.trim()) return;

    onAnalyze({
      imageBase64: imagePreview || undefined,
      textPrompt: textInput.trim() || undefined,
      subject,
    });
  };

  // Handle selecting a sample problem
  const handleSelectSample = (sample: SampleProblem) => {
    onSelectSubject(sample.category);
    setTextInput(sample.samplePrompt);
    setImagePreview(null);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Intro Hero Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Socratic Method • Patient & Step-by-Step</span>
        </div>
        <h2 className="font-academic text-3xl md:text-4xl font-bold text-slate-100 tracking-tight">
          Let’s work through your math problem together
        </h2>
        <p className="text-sm md:text-base text-slate-300 font-normal leading-relaxed">
          Upload a photo of your calculus or algebra homework, or type an equation.
          Prof. Clara won’t spoil the answer—she will guide you through Step 1 and answer every “Why did we do that?”.
        </p>
      </div>

      {/* Camera Modal overlay */}
      {isCameraActive && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4">
          <div className="relative bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden max-w-lg w-full p-4 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-400" />
                <span>Snap Math Problem Photo</span>
              </h3>
              <button
                onClick={stopCamera}
                className="p-1 rounded-lg text-slate-400 hover:text-white bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={stopCamera}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={captureCameraPhoto}
                className="px-5 py-2 rounded-xl text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                Capture
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Top: Image Drag and Drop Zone / Preview */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>1. Upload Math Problem Photo (Optional)</span>
              <span className="text-[11px] text-amber-400/90 font-medium">Calculus • Algebra • Physics</span>
            </label>

            {imagePreview ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950/80 p-3 max-h-72 flex items-center justify-center group">
                <img
                  src={imagePreview}
                  alt="Math problem preview"
                  className="max-h-64 object-contain rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setImagePreview(null)}
                  className="absolute top-3 right-3 p-2 bg-slate-900/90 hover:bg-rose-600 text-slate-200 hover:text-white rounded-xl shadow-lg border border-slate-700 transition-colors"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-slate-700/80 hover:border-amber-500/50 rounded-2xl p-6 md:p-8 text-center bg-slate-950/40 hover:bg-slate-950/70 transition-all cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-200">
                      Drag & drop your math photo here, or <span className="text-amber-400 underline decoration-amber-500/40">browse file</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Supports JPG, PNG, WEBP (textbook photos, handwritten work)
                    </p>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        startCamera();
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-amber-300 transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Take Photo with Camera
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Text Input & LaTeX toolbar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                2. Type or Paste Math Expression / Question
              </label>
              <div className="flex items-center gap-1 overflow-x-auto py-1">
                {[
                  { label: '∫', snippet: ' \\int ' },
                  { label: 'd/dx', snippet: ' \\frac{d}{dx} ' },
                  { label: 'a/b', snippet: ' \\frac{a}{b} ' },
                  { label: '√x', snippet: ' \\sqrt{x} ' },
                  { label: 'x²', snippet: '^2' },
                  { label: 'lim', snippet: ' \\lim_{x \\to 0} ' },
                  { label: 'log', snippet: ' \\log_2(x) ' },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => insertMathSnippet(btn.snippet)}
                    className="px-2 py-1 rounded bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-amber-300 transition-colors"
                    title={`Insert ${btn.label}`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="e.g. Find the integral \int x^2 \sin(x) dx using integration by parts, or solve 2x^2 + 5x - 3 = 0..."
              rows={3}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/30 transition-all font-mono"
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isLoading || (!imagePreview && !textInput.trim())}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 transition-all"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Prof. Clara is examining the problem...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-slate-950" />
                  <span>Start Step-by-Step Tutor Session</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Sample Problems Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-300 text-sm flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span>Or test with a sample problem:</span>
          </h3>
          <span className="text-xs text-slate-500">Click any card to start instantly</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SAMPLE_PROBLEMS.map((sample) => (
            <button
              key={sample.id}
              onClick={() => handleSelectSample(sample)}
              className="text-left bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 hover:border-amber-500/40 rounded-xl p-4 transition-all duration-200 group flex flex-col justify-between h-full space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    {sample.category}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {sample.difficulty}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-200 group-hover:text-amber-300 transition-colors">
                  {sample.title}
                </h4>
                <div className="bg-slate-950/70 rounded-lg p-2.5 border border-slate-800/80 text-center">
                  <KaTeXSnippet math={sample.latex} block={true} />
                </div>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {sample.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
