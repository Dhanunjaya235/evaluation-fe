import axios from 'axios';
import { extractAndCompressAudio } from '../utils/audio';
import type { EvaluationResponse } from '../types/evaluation';

// Get base URL from env or default to root (proxy)
// If the user provided a full URL in env, this will use it.
const API_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
    baseURL: API_URL,
});

export const evaluateAudio = async (file: File): Promise<EvaluationResponse> => {
    const audioBlob = await extractAndCompressAudio(file);
    const formData = new FormData();
    formData.append('file', audioBlob, `${file.name.split('.')[0]}.wav`);
    formData.append('language_code', 'eng');
    formData.append('diarize', 'true');
    formData.append('tag_audio_events', 'true');

    try {
        const response = await api.post<EvaluationResponse>('/evaluations/report', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data?.message || 'Evaluation failed');
        }
        throw error;
    }
};

export default api;
