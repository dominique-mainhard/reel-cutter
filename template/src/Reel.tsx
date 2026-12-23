// Talking-head reel, 1080×1920. Everything is driven by src/data/<slug>.json (see the ReelData type).
// Paint order, back to front: footage cuts (with optional transitions) → captions.
import React from "react";
import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from "remotion";

export type Transition = {type: "fade" | "slide"; frames: number};
// zoom: scale of the source (1 = fit). center: source point (0–1) kept at the centre of the screen.
// transition: how this cut comes in over the previous one (omit it for a plain cut).
export type Cut = {src: string; from: number; dur: number; srcIn: number; zoom: number; center: [number, number]; gainDb?: number; transition?: Transition};
export type CaptionCue = {from: number; to: number; text: string};
// The look of the captions. Every user picks their own (SKILL.md, "Estilo"); it travels in spec.json -> style.
export type Style = {
  font?: string; size?: number; weight?: number; color?: string; uppercase?: boolean;
  background?: string; // color of the box behind the text, or "none"
  outline?: string; // color of a thin outline around the letters, or "none"
  top?: number; // y of the caption, in px
};
export type ReelData = {
  fps: number; width: number; height: number; durationInFrames: number;
  cuts: Cut[]; captions?: CaptionCue[]; style?: Style;
};

// Neutral starting point, meant to be replaced.
const DEFAULT_STYLE: Required<Style> = {
  font: "Arial, sans-serif", size: 54, weight: 700, color: "#FFFFFF", uppercase: false,
  background: "rgba(0,0,0,.65)", outline: "none", top: 1400,
};
const TEXT_W = 860; // platforms crop the sides and put buttons on the right

const Caption: React.FC<{text: string; style?: Style}> = ({text, style}) => {
  const s = {...DEFAULT_STYLE, ...style};
  const boxed = s.background !== "none";
  return (
    <div style={{position: "absolute", left: (1080 - TEXT_W) / 2, width: TEXT_W, top: s.top, textAlign: "center"}}>
      <span style={{
        display: "inline-block", fontFamily: s.font, fontSize: s.size, fontWeight: s.weight, color: s.color, lineHeight: 1.2,
        textTransform: s.uppercase ? "uppercase" : "none", textWrap: "balance" as any,
        ...(boxed ? {background: s.background, padding: "10px 24px", borderRadius: 12} : {}),
        ...(s.outline !== "none" ? {WebkitTextStroke: `${Math.round(s.size / 7)}px ${s.outline}`, paintOrder: "stroke fill"} : {}),
      }}>{text}</span>
    </div>
  );
};

const Footage: React.FC<{cut: Cut; W: number; H: number; startFrom: number; volume: number}> = ({cut, W, H, startFrom, volume}) => {
  const z = cut.zoom;
  const clamp = (v: number) => Math.min(Math.max(v, 0.5 / z), 1 - 0.5 / z); // no black edges
  return (
    <OffthreadVideo src={staticFile(cut.src)} startFrom={startFrom} volume={volume} muted={volume === 0}
      style={{position: "absolute", width: W * z, height: H * z, left: W / 2 - clamp(cut.center[0]) * W * z, top: H / 2 - clamp(cut.center[1]) * H * z}} />
  );
};

const Incoming: React.FC<{t?: Transition; children: React.ReactNode}> = ({t, children}) => {
  const f = useCurrentFrame();
  const p = t ? interpolate(f, [0, t.frames], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) : 1;
  const eased = 1 - Math.pow(1 - p, 3);
  return (
    <AbsoluteFill style={{overflow: "hidden", opacity: t?.type === "fade" ? p : 1, transform: t?.type === "slide" ? `translateX(${((1 - eased) * 100).toFixed(2)}%)` : undefined}}>
      {children}
    </AbsoluteFill>
  );
};

export const Reel: React.FC<{data: ReelData}> = ({data}) => {
  const {width: W, height: H, cuts} = data;
  return (
    <AbsoluteFill style={{backgroundColor: "black"}}>
      {cuts.map((c, k) => {
        const prev = cuts[k - 1];
        const t = prev ? c.transition : undefined;
        return (
          <React.Fragment key={k}>
            {/* during a transition the previous cut keeps moving underneath, without sound */}
            {t ? (
              <Sequence from={c.from} durationInFrames={t.frames} premountFor={30}>
                <Footage cut={prev} W={W} H={H} startFrom={prev.srcIn + prev.dur} volume={0} />
              </Sequence>
            ) : null}
            <Sequence from={c.from} durationInFrames={c.dur} premountFor={30}>
              <Incoming t={t}><Footage cut={c} W={W} H={H} startFrom={c.srcIn} volume={Math.pow(10, (c.gainDb ?? 0) / 20)} /></Incoming>
            </Sequence>
          </React.Fragment>
        );
      })}
      {(data.captions ?? []).map((c, k) => (
        <Sequence key={`c${k}`} from={c.from} durationInFrames={Math.max(1, c.to - c.from)}><Caption text={c.text} style={data.style} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
