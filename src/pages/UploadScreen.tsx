import { useState, useRef } from 'react';
import { UploadCloud, FileAudio, AlertCircle, Loader2, ArrowLeft } from 'lucide-react'; // Added ArrowLeft
import { evaluateAudio } from '../services/api';
// import { EvaluationReport } from '../components/EvaluationReport'; // Original
// import { EvaluationReportV2 } from '../components/EvaluationReportV2'; // V2
// import { EvaluationReportV3 } from '../components/EvaluationReportV3'; // V3
import { EvaluationReportV4 } from '../components/EvaluationReportV4'; // V4
import type { EvaluationResponse } from '../types/evaluation';

export default function UploadScreen() {
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [evaluationResponse, setEvaluationResponse] = useState<EvaluationResponse | null>(null);
    const [message, setMessage] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSetFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            validateAndSetFile(e.target.files[0]);
        }
    };

    const validateAndSetFile = (selectedFile: File) => {
        const validTypes = ['audio/mpeg', 'video/mp4', 'audio/mp3'];
        const isExtensionValid = /\.(mp3|mp4)$/i.test(selectedFile.name);

        if (validTypes.includes(selectedFile.type) || isExtensionValid) {
            setFile(selectedFile);
            setStatus('idle');
            setMessage('');
            setEvaluationResponse(null);
        } else {
            setMessage('Invalid file type. Please upload MP3 or MP4.');
            setStatus('error');
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        try {
            setStatus('uploading');
            setMessage('');

            const response = await evaluateAudio(file);

            setEvaluationResponse(response);
            setStatus('success');
            setMessage('Evaluation complete');
        } catch (error: any) {
            console.error(error);
            setStatus('error');
            setMessage(error.message || 'An error occurred during evaluation');
        }
    };

    const handleReset = () => {
        setFile(null);
        setStatus('idle');
        setEvaluationResponse(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    if (status === 'success' && evaluationResponse) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8">
                <button
                    onClick={handleReset}
                    className="mb-6 flex items-center text-gray-600 hover:text-blue-600 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Upload another file
                </button>
                <EvaluationReportV4
                    report={evaluationResponse.report}
                    transcription={evaluationResponse.transcription}
                />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-12 px-4">
            <h1 className="text-4xl font-bold text-gray-800 mb-2 text-center">English Evaluation</h1>
            <p className="text-center text-gray-500 mb-10">Upload your speech to get detailed feedback on fluency, grammar, and pronunciation.</p>

            <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
                <div
                    className={`flex flex-col items-center justify-center w-full h-80 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 ${isDragging ? 'border-blue-500 bg-blue-50 scale-[1.02]' : 'border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                        }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {file ? (
                            <>
                                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                                    <FileAudio className="w-8 h-8 text-blue-600" />
                                </div>
                                <p className="mb-2 text-lg text-gray-700 font-semibold">{file.name}</p>
                                <p className="text-sm text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                            </>
                        ) : (
                            <>
                                <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                                    <UploadCloud className="w-8 h-8 text-blue-500" />
                                </div>
                                <p className="mb-2 text-lg text-gray-600"><span className="font-semibold text-blue-600">Click to upload</span> or drag and drop</p>
                                <p className="text-sm text-gray-400">MP3 or MP4 (MAX. 10MB)</p>
                            </>
                        )}
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept=".mp3,.mp4,audio/mpeg,video/mp4"
                        onChange={handleFileSelect}
                    />
                </div>

                <div className="mt-8">
                    <button
                        onClick={handleUpload}
                        disabled={!file || status === 'uploading'}
                        className={`w-full py-4 px-6 rounded-xl text-white font-semibold text-lg flex items-center justify-center gap-3 transition-all duration-200 shadow-lg ${!file || status === 'uploading'
                            ? 'bg-gray-300 cursor-not-allowed shadow-none'
                            : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-200 hover:-translate-y-0.5'
                            }`}
                    >
                        {status === 'uploading' && <Loader2 className="animate-spin w-6 h-6" />}
                        {status === 'uploading' ? 'Analyzing Speech...' : 'Start Evaluation'}
                    </button>
                    {status === 'uploading' && (
                        <p className="text-center text-sm text-gray-500 mt-3 animate-pulse">This may take a minute...</p>
                    )}
                </div>

                {status === 'error' && (
                    <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-start gap-3 border border-red-100">
                        <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                        <span>{message}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
