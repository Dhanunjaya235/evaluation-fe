// utils/audioProcessor.ts
export async function extractAndCompressAudio(file: File): Promise<Blob> {
    const audioContext = new AudioContext({ sampleRate: 16000 });

    const arrayBuffer = await file.arrayBuffer();
    const decodedAudio = await audioContext.decodeAudioData(arrayBuffer);

    // Convert to mono
    const monoBuffer = audioContext.createBuffer(
        1,
        decodedAudio.length,
        16000
    );

    const channelData = decodedAudio.getChannelData(0);
    monoBuffer.copyToChannel(channelData, 0);

    // Encode WAV
    const wavBuffer = encodeWAV(monoBuffer);
    return new Blob([wavBuffer], { type: 'audio/wav' });
}
function encodeWAV(audioBuffer: AudioBuffer): ArrayBuffer {
    const samples = audioBuffer.getChannelData(0);
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);

    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, 16000, true);
    view.setUint32(28, 16000 * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, 'data');
    view.setUint32(40, samples.length * 2, true);

    floatTo16BitPCM(view, 44, samples);
    return buffer;
}

function writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

function floatTo16BitPCM(
    view: DataView,
    offset: number,
    input: Float32Array
) {
    for (let i = 0; i < input.length; i++, offset += 2) {
        const s = Math.max(-1, Math.min(1, input[i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
}
