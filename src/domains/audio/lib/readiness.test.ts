import assert from "node:assert/strict";
import { test } from "node:test";

import { estimateFundamental } from "./analyze";
import {
  apply8D,
  applyBoostWithLimiter,
  cutSpans,
  detectSilenceSpans,
  encodeWav,
  joinAudio,
  MAX_AUDIO_BYTES,
  MAX_AUDIO_SECONDS,
  mergedCutSpans,
  validateAudioFile,
  validateDecodedAudio,
} from "./edit";
import { generateBinaural, generateMetronome } from "./generate";
import { integratedLoudness, shortTermLoudness } from "./lufs";

const rate = 48_000;

function sine(hz: number, length: number, amplitude = 0.3, sampleRate = rate) {
  return Float32Array.from({ length }, (_, i) =>
    amplitude * Math.sin(2 * Math.PI * hz * i / sampleRate));
}

test("Audio limits reject empty, unsupported and oversized inputs and empty WAV output", () => {
  assert.throws(() => validateAudioFile({ size: 0, type: "audio/wav" }), /empty/);
  assert.throws(() => validateAudioFile({ size: 200, type: "image/png" }), /unsupported/);
  assert.throws(() => validateAudioFile({ size: MAX_AUDIO_BYTES + 1, type: "audio/wav" }), /100 MB/);
  assert.doesNotThrow(() => validateAudioFile({ size: MAX_AUDIO_BYTES, type: "audio/wav" }));
  assert.throws(() => validateDecodedAudio(0, rate), /no decoded audio/);
  assert.throws(() => validateDecodedAudio(rate * MAX_AUDIO_SECONDS + 1, rate), /15-minute/);
  assert.doesNotThrow(() => validateDecodedAudio(rate * MAX_AUDIO_SECONDS, rate));
  assert.throws(() => encodeWav([new Float32Array(0)], rate, 0), /no audio/);
});

test("the WAV encoder preserves 1-frame stereo shape and rate", async () => {
  const wav = encodeWav([Float32Array.of(0.5), Float32Array.of(-0.5)], 44_100, 1);
  const bytes = Buffer.from(await wav.arrayBuffer());
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.readUInt16LE(22), 2);
  assert.equal(bytes.readUInt32LE(24), 44_100);
  assert.equal(bytes.toString("ascii", 36, 40), "data");
  assert.equal(bytes.readUInt32LE(40), 4);
  assert.equal(bytes.readInt16LE(44), 16_384);
  assert.equal(bytes.readInt16LE(46), -16_384);
});

test("cut estimate merges overlap and clamps to the same frames removed from both channels", () => {
  const spans = [{ start: 0, end: 0.5 }, { start: 0.25, end: 1 }, { start: 1.75, end: 3 }];
  const left = sine(440, rate * 2);
  const right = sine(220, rate * 2);
  const merged = mergedCutSpans(left.length, rate, spans);
  assert.deepEqual(merged, [{ from: 0, to: 48_000 }, { from: 84_000, to: 96_000 }]);
  const result = cutSpans([left, right], rate, spans);
  assert.equal(result.removed, 60_000);
  assert.deepEqual(result.channels, [left.slice(48_000, 84_000), right.slice(48_000, 84_000)]);
});

test("joining resamples unequal rates and keeps mono padding separate from stereo", () => {
  const left = sine(440, rate / 2);
  const right = sine(220, rate / 2);
  const mono = sine(440, rate / 4, 0.2, rate / 2);
  const joined = joinAudio([
    { channels: [left, right], length: left.length, sampleRate: rate },
    { channels: [mono], length: mono.length, sampleRate: rate / 2 },
  ]);
  assert.equal(joined.sampleRate, rate);
  assert.equal(joined.length, rate);
  assert.deepEqual(joined.channels[1].slice(0, right.length), right);
  assert.ok(joined.channels[1].slice(right.length).every((v) => v === 0));
  assert.ok(Math.abs(joined.channels[0][left.length + 200] - mono[100]) < 1e-6);
});

test("a negative-only right channel prevents a false gap and zero padding still detects quiet stereo", () => {
  const options = { thresholdDb: -40, minSilenceMs: 500 };
  const left = new Float32Array(rate * 2);
  const right = left.slice();
  right.fill(-0.2, 0, rate);
  assert.deepEqual(detectSilenceSpans([left, right], rate, options), [{ startSample: rate, endSample: rate * 2 }]);
  assert.deepEqual(detectSilenceSpans([new Float32Array(37)], rate, options), []);
});

test("short-term LUFS uses a full three-second stereo window and the requested LUFS reference holds", () => {
  for (const sampleRate of [44_100, 48_000, 96_000]) {
    const signal = sine(1000, sampleRate * 3, 10 ** (-23 / 20), sampleRate);
    const stereo = [signal, signal];
    const result = integratedLoudness(stereo, sampleRate);
    assert.ok(Math.abs(result.lufs + 23) < 0.1);
    assert.ok(Math.abs(result.shortTermMaxLufs + 23) < 0.1);
    assert.equal(shortTermLoudness(stereo, sampleRate).length, 1);
    assert.equal(integratedLoudness([signal.subarray(0, sampleRate * 3 - 1)], sampleRate).shortTermMaxLufs, -Infinity);
  }
});

test("the live pitch detector resolves E2, A2, A3, A4 and A5 within five cents", () => {
  for (const sampleRate of [44_100, 48_000, 96_000]) {
    const windowLength = 2 ** Math.ceil(Math.log2(Math.max(2048, 2 * sampleRate / 55 + 4)));
    for (const expected of [82.406889, 110, 220, 440, 880]) {
      const result = estimateFundamental(sine(expected, windowLength, 0.35, sampleRate), sampleRate, 55, 1000, 1);
      assert.ok(result.confidence > 0.9);
      assert.ok(Math.abs(1200 * Math.log2(result.hz / expected)) <= 5, `${expected} Hz, measured ${result.hz} Hz`);
    }
  }
  assert.equal(estimateFundamental(new Float32Array(37), rate, 55, 1000, 1).hz, 0);
});

test("8D rotates gain without flipping polarity or summing opposite stereo channels", () => {
  const source = new Float32Array(rate).fill(0.4);
  const [left, right] = apply8D([source, source.map((x) => -x)], rate, { rotationSec: 1, depth: 1 });
  assert.ok(left.every((x) => x > 0));
  assert.ok(right.every((x) => x < 0));
  assert.ok(left[0] > left[rate / 2]);
  assert.ok(Math.abs(right[0]) < Math.abs(right[rate / 2]));
});

test("volume hard mode counts only samples genuinely clipped", () => {
  const signal = Float32Array.of(0.25, 0.5, 0.75, -1);
  const hard = applyBoostWithLimiter(signal, 2, false);
  assert.deepEqual([...hard.out], [0.5, 1, 1, -1]);
  assert.equal(hard.clippedSamples, 2);
  assert.equal(applyBoostWithLimiter(signal, 1, false).clippedSamples, 0);
  assert.equal(applyBoostWithLimiter(signal, 2, true).clippedSamples, 0);
});

test("binaural output separates channels and the metronome produces the requested tempo", () => {
  const pair = generateBinaural(rate, { carrierHz: 200, beatHz: 10, durationSec: 1, amplitude: 0.5 });
  const starts = (signal: Float32Array) => signal.reduce((n, value, i) =>
    n + (i > 0 && signal[i - 1] <= 0 && value > 0 ? 1 : 0), 0);
  assert.equal(starts(pair.channels[0]), 195);
  assert.equal(starts(pair.channels[1]), 205);
  const click = generateMetronome(rate, { bpm: 120, beats: 4, beatsPerBar: 4, amplitude: 0.8, blockHz: 2000 });
  assert.equal(click.length, rate * 2);
  assert.equal(click.channels[0][rate / 2 - 1], 0);
  assert.ok(click.channels[0][rate / 2 + 1] > 0);
});
