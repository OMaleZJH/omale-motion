#!/usr/bin/env python3
"""
omale-motion | Audio-First TTS, BGM, SFX & Frame-Accurate Timeline Generator
----------------------------------------------------------------------------
Reads a structured storyboard script.json, synthesizes per-sentence narration
with Edge-TTS, trims dead silence, measures exact durations via ffprobe,
normalizes loudness (EBU R128), generates subtle procedural BGM & crisp UI SFX,
and outputs a frame-exact timeline.generated.json imported directly by Remotion.

Usage:
    python scripts/generate-audio.py \
        --script projects/gpt-image-2.6/script.json \
        --audio-dir public/demos/gpt-image-2.6/audio \
        --timeline src/demos/gpt-image-2.6/timeline.generated.json
"""
from __future__ import annotations
import argparse
import asyncio
import json
import math
import shutil
import struct
import subprocess
import tempfile
import wave
from pathlib import Path
import edge_tts


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def trim_silence_to_wav(src_mp3: Path, dst_wav: Path) -> float:
    """Decode MP3 to 44.1kHz mono WAV and trim leading/trailing dead silence."""
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(src_mp3),
            "-af",
            (
                "silenceremove=start_periods=1:start_duration=0:start_threshold=-45dB,"
                "areverse,"
                "silenceremove=start_periods=1:start_duration=0:start_threshold=-45dB,"
                "areverse"
            ),
            "-ar",
            "44100",
            "-ac",
            "1",
            str(dst_wav),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    return ffprobe_duration(dst_wav)


def make_silence_wav(dst_wav: Path, duration_sec: float):
    sr = 44100
    n_samples = max(1, int(round(duration_sec * sr)))
    with wave.open(str(dst_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(b"\x00\x00" * n_samples)


def generate_sfx(sfx_dir: Path):
    """Synthesize royalty-free subtle editorial UI SFX (pop, click, whoosh, chime)."""
    sfx_dir.mkdir(parents=True, exist_ok=True)
    sr = 44100

    def write_wav(path: Path, samples: list[float]):
        with wave.open(str(path), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            peak = max((abs(x) for x in samples), default=1.0)
            scale = 0.85 / max(peak, 1e-6)
            data = bytearray(len(samples) * 2)
            for idx, x in enumerate(samples):
                v = int(max(-1.0, min(1.0, x * scale)) * 32767)
                struct.pack_into("<h", data, idx * 2, v)
            wf.writeframes(data)

    # 1. Soft Pop (card entrance)
    n = int(sr * 0.11)
    pop, phase = [], 0.0
    for i in range(n):
        t = i / sr
        env = math.sin(math.pi * min(1.0, t / 0.012)) if t < 0.012 else math.exp(-32.0 * (t - 0.012))
        freq = 320.0 + 360.0 * math.exp(-24.0 * t)
        phase += 2.0 * math.pi * freq / sr
        pop.append(math.sin(phase) * env * 0.6)
    write_wav(sfx_dir / "pop.wav", pop)

    # 2. Crisp Click (UI button tap)
    n = int(sr * 0.06)
    click = [
        (math.sin(2 * math.pi * 1200 * (i / sr)) * 0.6 + math.sin(2 * math.pi * 2600 * (i / sr)) * 0.4)
        * math.exp(-70.0 * (i / sr))
        for i in range(n)
    ]
    write_wav(sfx_dir / "click.wav", click)

    # 3. Soft Air Whoosh (scene transition)
    dur = 0.32
    n = int(sr * dur)
    whoosh, seed, lp = [], 1234567, 0.0
    for i in range(n):
        t = i / sr
        seed = (1103515245 * seed + 12345) & 0x7FFFFFFF
        noise = (seed / 0x3FFFFFFF) - 1.0
        env = math.sin(math.pi * (t / dur)) ** 1.6
        cutoff = 0.04 + 0.16 * math.sin(math.pi * (t / dur))
        lp += cutoff * (noise - lp)
        tone = math.sin(2 * math.pi * (160 + 220 * (t / dur)) * t) * 0.12
        whoosh.append((lp * 0.9 + tone) * env)
    write_wav(sfx_dir / "whoosh.wav", whoosh)

    # 4. Warm Chime (reveal / highlight)
    n = int(sr * 0.42)
    chime = []
    for i in range(n):
        t = i / sr
        env1 = min(1.0, t / 0.015) * math.exp(-8.5 * t)
        env2 = (
            min(1.0, max(0.0, (t - 0.055) / 0.015)) * math.exp(-9.0 * max(0.0, t - 0.055))
            if t > 0.055
            else 0.0
        )
        s = (
            math.sin(2 * math.pi * 587.33 * t) * 0.55 * env1
            + math.sin(2 * math.pi * 1174.66 * t) * 0.18 * env1
            + math.sin(2 * math.pi * 880.0 * t) * 0.55 * env2
            + math.sin(2 * math.pi * 1760.0 * t) * 0.15 * env2
        )
        chime.append(s)
    write_wav(sfx_dir / "chime.wav", chime)


def generate_ambient_bgm(total_duration: float, out_mp3: Path, tmp_dir: Path):
    """Synthesize a warm, non-intrusive editorial BGM bed (Fmaj7-G6-Em7-Am7 @ 108 BPM)."""
    sr = 44100
    dur = total_duration + 2.0
    n = int(sr * dur)
    beat_sec = 60.0 / 108.0
    bar_sec = beat_sec * 4.0

    chords = [
        [174.61, 220.00, 261.63, 329.63],
        [196.00, 246.94, 293.66, 329.63],
        [164.81, 196.00, 246.94, 293.66],
        [220.00, 261.63, 329.63, 392.00],
    ]
    arp_notes = [
        [523.25, 659.25, 783.99, 659.25, 523.25, 659.25, 880.00, 659.25],
        [587.33, 659.25, 783.99, 659.25, 587.33, 783.99, 987.77, 783.99],
        [493.88, 587.33, 783.99, 587.33, 493.88, 659.25, 783.99, 659.25],
        [523.25, 659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25],
    ]

    samples = [0.0] * n
    for i in range(n):
        t = i / sr
        bar_idx = int(t / bar_sec) % len(chords)
        bar_t = t % bar_sec
        beat_t = t % beat_sec
        eighth_sec = beat_sec / 2.0
        eighth_idx = int(bar_t / eighth_sec) % 8
        eighth_t = bar_t % eighth_sec

        pad_env = min(1.0, bar_t / 0.12) * math.exp(-0.55 * bar_t)
        pad = sum(
            math.sin(2.0 * math.pi * f * t) * 0.16 + math.sin(2.0 * math.pi * (f * 2.0) * t) * 0.035
            for f in chords[bar_idx]
        )

        pluck = 0.0
        if eighth_idx in (0, 2, 3, 5, 6):
            pf = arp_notes[bar_idx][eighth_idx]
            p_env = min(1.0, eighth_t / 0.008) * math.exp(-12.0 * eighth_t)
            pluck = (math.sin(2.0 * math.pi * pf * t) + 0.2 * math.sin(2.0 * math.pi * pf * 2.0 * t)) * 0.11 * p_env

        half_t = bar_t % (beat_sec * 2.0)
        bf = chords[bar_idx][0] / 2.0
        bass = math.sin(2.0 * math.pi * bf * t) * 0.22 * min(1.0, half_t / 0.02) * math.exp(-3.2 * half_t)

        kick_env = math.exp(-26.0 * beat_t)
        kick_freq = 55.0 + 70.0 * math.exp(-38.0 * beat_t)
        kick = math.sin(2.0 * math.pi * kick_freq * beat_t) * 0.14 * kick_env

        master = min(1.0, t / 0.8) * min(1.0, max(0.0, (dur - t) / 1.5))
        samples[i] = (pad * pad_env + pluck + bass + kick) * master

    raw_wav = tmp_dir / "bgm_raw.wav"
    with wave.open(str(raw_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        peak = max((abs(x) for x in samples), default=1.0)
        scale = 0.75 / max(peak, 1e-6)
        buf = bytearray(n * 2)
        for idx, x in enumerate(samples):
            v = int(max(-1.0, min(1.0, x * scale)) * 32767)
            struct.pack_into("<h", buf, idx * 2, v)
        wf.writeframes(buf)

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(raw_wav),
            "-af",
            "lowpass=f=3600,acompressor=threshold=-16dB:ratio=2:attack=20:release=150",
            "-b:a",
            "160k",
            str(out_mp3),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


async def synth_line(text: str, out_mp3: Path, voice: str, rate: str, pitch: str):
    comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await comm.save(str(out_mp3))


async def build_audio_timeline(script_path: Path, audio_dir: Path, timeline_out: Path, skip_bgm: bool):
    spec = json.loads(script_path.read_text(encoding="utf-8"))
    fps = int(spec.get("fps", 30))
    width = int(spec.get("width", 1920))
    height = int(spec.get("height", 1080))
    voice = spec.get("voice", "zh-CN-YunxiNeural")
    rate = spec.get("rate", "+6%")
    pitch = spec.get("pitch", "+0Hz")
    line_gap_sec = float(spec.get("lineGapMs", 150)) / 1000.0
    scenes = spec["scenes"]

    audio_dir.mkdir(parents=True, exist_ok=True)
    timeline_out.parent.mkdir(parents=True, exist_ok=True)
    tmp_dir = Path(tempfile.mkdtemp(prefix="omale_motion_tts_"))

    try:
        print(f"1) Synthesizing Edge-TTS ({voice}, rate={rate})...")
        concat_files: list[Path] = []
        timeline_scenes = []
        all_subtitles = []
        cursor_sec = 0.0

        for s_idx, scene in enumerate(scenes):
            scene_start = cursor_sec
            lead_in = float(scene.get("leadInMs", 220)) / 1000.0
            lead_out = float(scene.get("leadOutMs", 380)) / 1000.0

            sil_in = tmp_dir / f"s{s_idx:02d}_in.wav"
            make_silence_wav(sil_in, lead_in)
            concat_files.append(sil_in)
            cursor_sec += lead_in

            scene_cues = {}
            for l_idx, line in enumerate(scene["lines"]):
                mp3_path = tmp_dir / f"s{s_idx:02d}_l{l_idx:02d}.mp3"
                wav_path = tmp_dir / f"s{s_idx:02d}_l{l_idx:02d}.wav"
                await synth_line(line["text"], mp3_path, voice, rate, pitch)
                dur = trim_silence_to_wav(mp3_path, wav_path)

                start_sec = cursor_sec
                end_sec = cursor_sec + dur
                concat_files.append(wav_path)
                cursor_sec = end_sec

                sub_item = {
                    "sceneId": scene["id"],
                    "cue": line["cue"],
                    "text": line["text"],
                    "highlights": line.get("highlights", []),
                    "startSec": round(start_sec, 3),
                    "endSec": round(end_sec, 3),
                    "startFrame": int(round(start_sec * fps)),
                    "endFrame": int(round(end_sec * fps)),
                    "localStartFrame": int(round((start_sec - scene_start) * fps)),
                    "localEndFrame": int(round((end_sec - scene_start) * fps)),
                }
                scene_cues[line["cue"]] = {
                    "startSec": round(start_sec - scene_start, 3),
                    "endSec": round(end_sec - scene_start, 3),
                    "localStartFrame": sub_item["localStartFrame"],
                    "localEndFrame": sub_item["localEndFrame"],
                }
                all_subtitles.append(sub_item)

                if l_idx < len(scene["lines"]) - 1:
                    gap_wav = tmp_dir / f"s{s_idx:02d}_g{l_idx:02d}.wav"
                    make_silence_wav(gap_wav, line_gap_sec)
                    concat_files.append(gap_wav)
                    cursor_sec += line_gap_sec

            sil_out = tmp_dir / f"s{s_idx:02d}_out.wav"
            make_silence_wav(sil_out, lead_out)
            concat_files.append(sil_out)
            cursor_sec += lead_out

            scene_end = cursor_sec
            start_frame = int(round(scene_start * fps))
            end_frame = int(round(scene_end * fps))
            timeline_scenes.append(
                {
                    "id": scene["id"],
                    "chapter": scene["chapter"],
                    "title": scene["title"],
                    "startSec": round(scene_start, 3),
                    "endSec": round(scene_end, 3),
                    "durationSec": round(scene_end - scene_start, 3),
                    "startFrame": start_frame,
                    "endFrame": end_frame,
                    "durationInFrames": max(1, end_frame - start_frame),
                    "cues": scene_cues,
                }
            )
            print(
                f"  Scene {s_idx+1} [{scene['id']}]: {scene_start:.2f}s -> {scene_end:.2f}s ({end_frame - start_frame}f)"
            )

        print("2) Concatenating & normalizing narration track...")
        list_file = tmp_dir / "concat.txt"
        with open(list_file, "w", encoding="utf-8") as f:
            for p in concat_files:
                escaped = str(p).replace("\\", "/")
                f.write(f"file '{escaped}'\n")

        narration_mp3 = audio_dir / "narration.mp3"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(list_file),
                "-af",
                "loudnorm=I=-15:TP=-1.5:LRA=9",
                "-b:a",
                "192k",
                str(narration_mp3),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        actual_dur = ffprobe_duration(narration_mp3)
        total_frames = int(math.ceil(actual_dur * fps))
        if timeline_scenes:
            timeline_scenes[-1]["endFrame"] = total_frames
            timeline_scenes[-1]["durationInFrames"] = total_frames - timeline_scenes[-1]["startFrame"]

        print(f"3) Master narration: {actual_dur:.2f}s ({total_frames} frames @ {fps}fps)")
        print("4) Synthesizing UI SFX...")
        generate_sfx(audio_dir / "sfx")

        if not skip_bgm:
            print("5) Synthesizing ambient editorial BGM...")
            generate_ambient_bgm(actual_dur, audio_dir / "bgm.mp3", tmp_dir)

        manifest = {
            "fps": fps,
            "width": width,
            "height": height,
            "totalDurationSec": round(actual_dur, 3),
            "durationInFrames": total_frames,
            "voice": voice,
            "scenes": timeline_scenes,
            "subtitles": all_subtitles,
        }
        timeline_out.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Done! Wrote timeline -> {timeline_out}")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def main():
    parser = argparse.ArgumentParser(description="Generate Edge-TTS narration, BGM, SFX, and Remotion timeline JSON.")
    parser.add_argument("--script", required=True, help="Path to structured script.json")
    parser.add_argument("--audio-dir", required=True, help="Output directory for narration.mp3, bgm.mp3, and sfx/")
    parser.add_argument("--timeline", required=True, help="Output path for timeline.generated.json")
    parser.add_argument("--skip-bgm", action="store_true", help="Skip generating ambient bgm.mp3")
    args = parser.parse_args()

    asyncio.run(
        build_audio_timeline(
            Path(args.script).resolve(),
            Path(args.audio_dir).resolve(),
            Path(args.timeline).resolve(),
            args.skip_bgm,
        )
    )


if __name__ == "__main__":
    main()
