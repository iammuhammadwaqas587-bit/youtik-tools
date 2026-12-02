import { Mp3Encoder } from '@breezystack/lamejs';

export interface AudioEncodeRequest {
  id: string;
  format: 'mp3' | 'wav';
  sampleRate: number;
  bitrateKbps: number;
  channels: Float32Array[];
}

export interface AudioEncodeProgress {
  type: 'progress';
  id: string;
  percent: number;
}

export interface AudioEncodeComplete {
  type: 'complete';
  id: string;
  buffer: ArrayBuffer;
  mimeType: string;
}

export interface AudioEncodeError {
  type: 'error';
  id: string;
  message: string;
}

function floatToInt16(input: Float32Array): Int16Array {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
  }
  return output;
}

function encodeWavBuffer(channels: Float32Array[], sampleRate: number): ArrayBuffer {
  const numChannels = Math.min(2, Math.max(1, channels.length));
  const numFrames = channels[0].length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataByteLength = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16-bit
  writeString(36, 'data');
  view.setUint32(40, dataByteLength, true);

  const left = channels[0];
  const right = numChannels > 1 ? channels[1] : channels[0];
  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    view.setInt16(offset, l < 0 ? Math.round(l * 0x8000) : Math.round(l * 0x7fff), true);
    offset += 2;
    if (numChannels > 1) {
      const r = Math.max(-1, Math.min(1, right[i]));
      view.setInt16(offset, r < 0 ? Math.round(r * 0x8000) : Math.round(r * 0x7fff), true);
      offset += 2;
    }
  }

  return buffer;
}

self.onmessage = (event: MessageEvent<AudioEncodeRequest>) => {
  const { id, format, sampleRate, bitrateKbps, channels } = event.data;

  try {
    if (!channels || channels.length === 0 || channels[0].length === 0) {
      throw new Error('No audio samples available to encode.');
    }

    if (format === 'wav') {
      self.postMessage({ type: 'progress', id, percent: 50 } satisfies AudioEncodeProgress);
      const wavBuffer = encodeWavBuffer(channels, sampleRate);
      self.postMessage({ type: 'progress', id, percent: 100 } satisfies AudioEncodeProgress);
      (self as unknown as Worker).postMessage(
        {
          type: 'complete',
          id,
          buffer: wavBuffer,
          mimeType: 'audio/wav',
        } satisfies AudioEncodeComplete,
        [wavBuffer]
      );
      return;
    }

    // MP3 encoding via @breezystack/lamejs
    const numChannels = channels.length >= 2 ? 2 : 1;
    const encoder = new Mp3Encoder(numChannels, sampleRate, bitrateKbps || 192);
    const leftInt16 = floatToInt16(channels[0]);
    const rightInt16 = numChannels === 2 ? floatToInt16(channels[1]) : undefined;

    const mp3Chunks: Uint8Array[] = [];
    const blockSize = 1152;
    const totalSamples = leftInt16.length;
    let lastReportedPct = 0;

    for (let i = 0; i < totalSamples; i += blockSize) {
      const leftChunk = leftInt16.subarray(i, i + blockSize);
      const rightChunk = rightInt16 ? rightInt16.subarray(i, i + blockSize) : undefined;
      const encoded = encoder.encodeBuffer(leftChunk, rightChunk);
      if (encoded.length > 0) {
        mp3Chunks.push(new Uint8Array(encoded));
      }
      const pct = Math.min(96, Math.round((i / totalSamples) * 96));
      if (pct >= lastReportedPct + 5) {
        lastReportedPct = pct;
        self.postMessage({ type: 'progress', id, percent: pct } satisfies AudioEncodeProgress);
      }
    }

    const flushed = encoder.flush();
    if (flushed.length > 0) {
      mp3Chunks.push(new Uint8Array(flushed));
    }

    const totalBytes = mp3Chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
    const merged = new Uint8Array(totalBytes);
    let writeOffset = 0;
    for (const chunk of mp3Chunks) {
      merged.set(chunk, writeOffset);
      writeOffset += chunk.byteLength;
    }

    self.postMessage({ type: 'progress', id, percent: 100 } satisfies AudioEncodeProgress);
    const outBuffer = merged.buffer;
    (self as unknown as Worker).postMessage(
      {
        type: 'complete',
        id,
        buffer: outBuffer,
        mimeType: 'audio/mpeg',
      } satisfies AudioEncodeComplete,
      [outBuffer]
    );
  } catch (err: any) {
    self.postMessage({
      type: 'error',
      id,
      message: err?.message || 'Audio encoding failed inside browser worker.',
    } satisfies AudioEncodeError);
  }
};
