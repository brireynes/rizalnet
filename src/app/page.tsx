"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";

// Homepage only. The existing graph routes and Cytoscape logic remain unchanged.
const novels = [
  {
    id: "noli",
    title: "Noli Me Tangere",
    subtitle: "Touch Me Not",
    year: "1887",
    description: "Follow Crisóstomo Ibarra's return to San Diego and the web of friars, officials, and townsfolk around him.",
  },
  {
    id: "fili",
    title: "El Filibusterismo",
    subtitle: "The Reign of Greed",
    year: "1891",
    description: "Thirteen years later, the jeweler Simoun plots revenge while students, priests, and peasants face a hardened colony.",
  },
] as const;

const CSS = `
.rn-encyclopedia {
    --ink: #372b20;
    position: relative;
    isolation: isolate;
    min-height: 100vh;
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    color: #f8ecd7;
    background: #443328;
    font-family: Georgia, 'Times New Roman', serif;
}
.rn-encyclopedia * { box-sizing: border-box; }
.rn-encyclopedia::before {
    content: '';
    position: absolute;
    inset: -18px;
    z-index: -2;
    background: url('/images/rizal-era-manila.jpg') center 48% / cover no-repeat;
    filter: blur(5px) sepia(.32) brightness(.78);
    pointer-events: none;
}
.rn-encyclopedia::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: radial-gradient(ellipse at center, rgba(44,29,18,.07), rgba(24,17,12,.72)), linear-gradient(180deg, rgba(28,20,14,.30), rgba(28,20,14,.20) 45%, rgba(28,20,14,.55));
    pointer-events: none;
}
.rn-ency-header {
    display: flex;
    justify-content: center;
    padding: 26px 20px 8px;
}
.rn-ency-brand {
    color: #f8ecd7;
    text-decoration: none;
    font-size: clamp(22px, 3vw, 30px);
    font-weight: 600;
    letter-spacing: .06em;
    text-shadow: 0 2px 8px #21170e;
}
.rn-ency-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 18px clamp(22px, 6vw, 90px) 34px;
}
.rn-ency-intro { text-align: center; margin: 0 0 34px; text-shadow: 0 2px 8px #21170e; }
.rn-ency-intro h1 { margin: 0; font-weight: 500; font-size: clamp(20px, 3.6vw, 36px); line-height: 1.15; }
.rn-ency-intro p { margin: 10px 0 0; font-family: Arial, sans-serif; font-size: clamp(11px, 1.4vw, 14px); letter-spacing: .045em; color: #f5e9d5; }
.rn-ency-book {
    position: relative;
    width: min(100%, 930px, 135svh);
    aspect-ratio: 1.85 / 1;
    container-type: inline-size;
    isolation: isolate;
    margin: 0 auto 30px;
}
.rn-ency-cover {
    position: absolute;
    inset: -1.5% -1.65% -4.8%;
    border: 2px solid #291b15;
    border-radius: 12px 12px 16px 16px;
    background: repeating-linear-gradient(115deg, rgba(255,255,255,.025) 0 1px, transparent 1px 4px), linear-gradient(145deg,#624334,#38231d 60%,#271814);
    box-shadow: 0 3px 0 #231711, 0 6px 0 #37231b, 0 23px 38px rgba(0,0,0,.55), inset 0 0 0 3px #72523c, inset 0 0 0 5px #473024;
    z-index: -3;
}
/* Compact page block: a few fine, low-contrast paper edges. */
.rn-ency-stack {
    position: absolute;
    width: 50%;
    top: .45%;
    bottom: -3.4%;
    background:
        linear-gradient(180deg, transparent 86%, rgba(100,72,38,.18)),
        repeating-linear-gradient(180deg, #ded0ac 0 1px, #cbbd99 1px 1.4px, #e3d5b1 1.4px 2.7px);
    border: 1px solid #b29c76;
    box-shadow: inset 0 -2px 5px rgba(77,50,25,.14), 0 2px 3px rgba(38,23,13,.3);
    z-index: -2;
}
.rn-ency-stack.left { left: -.42%; border-radius: 5px 0 6px 6px; }
.rn-ency-stack.right { right: -.42%; border-radius: 0 5px 6px 6px; }
.rn-ency-slot {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 50%;
    z-index: 1;
}
.rn-ency-slot.left { left: 0; }
.rn-ency-slot.right { right: 0; }
.rn-ency-page {
    position: absolute;
    inset: 0;
    overflow: hidden;
    color: var(--ink);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 5cqw 4.5cqw;
    text-align: center;
    border: 1px solid #bba67e;
}
.rn-ency-slot.left .rn-ency-page {
    border-radius: 7px 2px 0 7px;
    background: radial-gradient(ellipse at 40% 40%,rgba(255,255,255,.38),transparent 75%), linear-gradient(90deg,#e8d9b5 0%,#f7edce 7%,#f6edcf 77%,#e7d5a7 94%,#b29b6d 100%);
    box-shadow: inset 0 0 17px #a38b5433, 0 3px 4px #46301c33;
}
.rn-ency-slot.right .rn-ency-page {
    border-radius: 2px 7px 7px 0;
    background: radial-gradient(ellipse at 60% 40%,rgba(255,255,255,.38),transparent 75%), linear-gradient(270deg,#e8d9b5 0%,#f7edce 7%,#f6edcf 77%,#e7d5a7 94%,#b29b6d 100%);
    box-shadow: inset 0 0 17px #a38b5433, 0 3px 4px #46301c33;
}
/* Only the small outer top corner lifts. The paper and title stay still. */
.rn-ency-curl {
    position: absolute;
    top: 0;
    width: clamp(14px, 4.2cqw, 38px);
    aspect-ratio: 1;
    z-index: 2;
    pointer-events: none;
    opacity: 0;
    transform: scale(.12);
    transition: transform 280ms cubic-bezier(.2,.75,.25,1), opacity 230ms ease;
    filter: drop-shadow(1px 3px 2px rgba(75,48,21,.30));
}
.rn-ency-curl::before, .rn-ency-curl::after {
    content: '';
    position: absolute;
    inset: 0;
}
.rn-ency-slot.left .rn-ency-curl { left: 0; transform-origin: top left; }
.rn-ency-slot.right .rn-ency-curl { right: 0; transform-origin: top right; }
/* Dark underside revealed by the lifted paper. */
.rn-ency-slot.left .rn-ency-curl::before {
    clip-path: polygon(0 0, 100% 0, 0 100%);
    background: linear-gradient(135deg, #c7b38b, #ece0bd 68%);
}
.rn-ency-slot.right .rn-ency-curl::before {
    clip-path: polygon(0 0, 100% 0, 100% 100%);
    background: linear-gradient(225deg, #c7b38b, #ece0bd 68%);
}
/* Soft highlight on the reverse of the folded corner. */
.rn-ency-slot.left .rn-ency-curl::after {
    clip-path: polygon(100% 0, 100% 100%, 0 100%);
    background: linear-gradient(135deg, #bda77d 47%, #fdf6df 57%, #e5d5ae 87%);
    border-radius: 0 0 5px 0;
}
.rn-ency-slot.right .rn-ency-curl::after {
    clip-path: polygon(0 0, 100% 100%, 0 100%);
    background: linear-gradient(225deg, #bda77d 47%, #fdf6df 57%, #e5d5ae 87%);
    border-radius: 0 0 0 5px;
}
@media (hover: hover) and (pointer: fine) {
    .rn-ency-slot:hover .rn-ency-curl { opacity: 1; transform: scale(1); }
}
.rn-ency-slot:focus-within .rn-ency-curl { opacity: 1; transform: scale(1); }
.rn-ency-spine {
    position: absolute;
    left: 50%; top: 0; bottom: -3%; width: 3%;
    transform: translateX(-50%);
    background: linear-gradient(to right, transparent,rgba(73,48,22,.32) 45%,rgba(73,48,22,.45) 50%,rgba(73,48,22,.25) 55%,transparent);
    pointer-events: none;
    z-index: 3;
}
.rn-ency-frame {
    position: absolute;
    inset: 3.3cqw 2.6cqw;
    border: 1px solid rgba(133,102,57,.28);
    outline: 1px solid rgba(133,102,57,.12);
    outline-offset: 3px;
    pointer-events: none;
}
.rn-ency-kicker { font-family: Arial,sans-serif; text-transform: uppercase; letter-spacing: .16em; font-size: clamp(9px,1.16cqw,12px); color: #775a3c; margin: 0 0 1.5cqw; }
.rn-ency-title { margin: 0; font-weight: 500; font-size: clamp(19px,4.1cqw,40px); line-height: 1.12; }
.rn-ency-title a { color: inherit; text-decoration: none; display: inline-block; position: relative; padding: 3px 1px; text-underline-offset: .16em; transition: color 220ms ease, text-shadow 220ms ease; }
.rn-ency-slot.left .rn-ency-title a:hover,
.rn-ency-slot.left .rn-ency-title a:focus-visible {
    color: #205f56;
    text-shadow: 0 0 5px #79bca999, 0 0 13px #69ad9c77;
}
.rn-ency-slot.right .rn-ency-title a:hover,
.rn-ency-slot.right .rn-ency-title a:focus-visible {
    color: #913e27;
    text-shadow: 0 0 5px #d68a6499, 0 0 13px #cc794477;
}
.rn-ency-title a:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; border-radius: 2px; }
.rn-ency-slot.left .rn-ency-title { color: #31655e; }
.rn-ency-slot.right .rn-ency-title { color: #92503d; }
.rn-ency-author { font-size: clamp(11px,1.6cqw,16px); font-style: italic; margin: 1.3cqw 0 0; color: #765d42; }
.rn-ency-ornament { display: flex; align-items: center; gap: 8px; color: #a48b5f; width: 65%; margin: 2.2cqw 0; font-size: 13px; }
.rn-ency-ornament::before,.rn-ency-ornament::after { content: ''; height: 1px; background: #b49c70; flex: 1; }
.rn-ency-description { font-size: clamp(12px,1.8cqw,17px); line-height: 1.65; margin: 0; max-width: 310px; }
.rn-ency-number { position: absolute; bottom: 4.7cqw; font-size: clamp(10px,1.2cqw,12px); color: #947a53; }
.rn-ency-foot { text-align: center; padding: 0 16px 15px; font: 11px/1.5 Arial,sans-serif; color: #eadbc2; text-shadow: 0 1px 5px #21170e; }
.rn-ency-foot a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
@media (max-width: 600px) {
    .rn-ency-header { padding-top: 20px; }
    .rn-ency-main { padding: 14px 22px 24px; }
    .rn-ency-intro { margin-bottom: 26px; }
    .rn-ency-book { width: 100%; aspect-ratio: 1.02 / 1; margin-bottom: 26px; }
    .rn-ency-page { padding: 6cqw 4.2cqw; }
    .rn-ency-title { font-size: clamp(16px,5.3cqw,30px); overflow-wrap: anywhere; }
    .rn-ency-kicker { font-size: clamp(8px,2.15cqw,11px); letter-spacing: .07em; }
    .rn-ency-author { font-size: clamp(10px,2.8cqw,13px); }
    .rn-ency-description { font-size: clamp(10px,3cqw,14px); line-height: 1.5; }
    .rn-ency-ornament { margin: 3cqw 0; }
    .rn-ency-number { bottom: 4.8cqw; }
}
@media (max-width: 350px) { .rn-ency-book { aspect-ratio: .82 / 1; } }
@media (prefers-reduced-motion: reduce) {
    .rn-ency-curl, .rn-ency-title a { transition: none !important; }
}

/* Intro: a single spine, with strictly sequential cover and paper turns.
   0–600ms closed; 600–1600ms cover; 1750–2230ms leaf 1;
   2300–2780ms leaf 2; 2850–3330ms leaf 3; 3400–3700ms titles. */
.rn-ency-book { perspective: 1800px; }
.rn-ency-book.is-opening {
    animation: rn-book-center 1600ms linear both;
}
.rn-ency-book.is-opening .rn-ency-cover {
    animation: rn-cover-reveal 1600ms linear both;
}
.rn-ency-book.is-opening .rn-ency-stack.left,
.rn-ency-book.is-opening .rn-ency-slot.left,
.rn-ency-book.is-opening .rn-ency-spine {
    animation: rn-left-reveal 2230ms step-end both;
}
.rn-ency-book.is-opening .rn-ency-page > :not(.rn-ency-frame):not(.rn-ency-curl) {
    animation: rn-content-reveal 300ms ease-out 3400ms both;
}
.rn-ency-book.is-opening .rn-ency-title a { pointer-events: none; }
.rn-ency-book.is-opening .rn-ency-curl { visibility: hidden; }
.rn-ency-opening-cover, .rn-ency-turn-leaf {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 50%;
    transform-origin: left center;
    transform-style: preserve-3d;
    pointer-events: none;
    /* No opacity, filter or clipping on the rotating 3D element. */
}
.rn-ency-opening-cover {
    top: -1.5%;
    bottom: -2%;
    width: 51.65%;
    z-index: 12;
    animation:
        rn-open-cover 1000ms linear 600ms both,
        rn-cover-layer 2230ms step-end both;
}
.rn-ency-cover-front, .rn-ency-cover-inside,
.rn-ency-leaf-front, .rn-ency-leaf-back {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    overflow: hidden;
}
.rn-ency-cover-front {
    animation: rn-front-face 1000ms step-end 600ms both;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 1.5cqw;
    padding: 4cqw 3cqw;
    border: 2px solid #2d1b13;
    border-radius: 3px 12px 12px 3px;
    color: #ead099;
    text-align: center;
    background:
        repeating-linear-gradient(115deg, rgba(255,255,255,.025) 0 1px, transparent 1px 4px),
        linear-gradient(90deg,#2e1c16 0%,#684638 8%,#4e3024 17%,#54372a 80%,#38231b);
    box-shadow: inset 0 0 0 4px #75533b, inset 0 0 0 6px #42291e, 0 8px 20px #1d120c66;
}
.rn-ency-cover-front::before {
    content: '';
    position: absolute;
    inset: 7%;
    border: 1px solid #b89358;
    outline: 1px solid #8f6c3f;
    outline-offset: 4px;
}
.rn-ency-cover-front::after {
    content: '';
    position: absolute;
    inset: 10%;
    border: 1px solid #b8935855;
}
.rn-ency-cover-front > * { position: relative; z-index: 1; }
.rn-ency-cover-small {
    font: 500 clamp(8px,1.25cqw,12px)/1.4 Arial,sans-serif;
    text-transform: uppercase;
    letter-spacing: .18em;
    color: #cfb17c;
}
.rn-ency-cover-title {
    font-size: clamp(20px,5.4cqw,50px);
    font-weight: 500;
    line-height: 1.04;
    text-shadow: 0 1px 1px #20130d, 0 0 12px #b89b5d40;
    margin: 0;
}
.rn-ency-cover-mark { color: #c9a769; font-size: clamp(18px,4cqw,36px); line-height: 1; }
.rn-ency-cover-inside {
    animation: rn-cover-inside-face 2230ms step-end both;
    transform: rotateY(180deg);
    border: 2px solid #513627;
    border-radius: 10px 2px 2px 10px;
    background: linear-gradient(90deg,#b79b71,#e7d5ad 12%,#e9d9b6 84%,#ad9063);
    box-shadow: inset 0 0 0 5px #695039;
}
.rn-ency-turn-leaf {
    z-index: 10;
    animation:
        rn-turn-leaf 480ms linear var(--turn-delay) both,
        rn-leaf-finished 480ms step-end var(--turn-delay) both;
}
.rn-ency-leaf-front, .rn-ency-leaf-back {
    border: 1px solid #c3ae84;
    border-radius: 2px 7px 7px 2px;
    background: linear-gradient(90deg,#c7af7d,#f2e6c4 17%,#fcf3d9 77%,#e7d6af);
    box-shadow: 1px 2px 6px #4d331a33;
}
.rn-ency-leaf-front { animation: rn-front-face 480ms step-end var(--turn-delay) both; }
.rn-ency-leaf-back {
    animation: rn-leaf-back-face 480ms step-end var(--turn-delay) both;
    transform: rotateY(180deg);
    border-radius: 7px 2px 2px 7px;
    background: linear-gradient(270deg,#c7af7d,#f2e6c4 17%,#fcf3d9 77%,#e7d6af);
}
@keyframes rn-book-center {
    0%, 37.5% { transform: translateX(-25%); }
    68.75% { transform: translateX(-12.5%); }
    100% { transform: translateX(0); }
}
@keyframes rn-cover-reveal {
    0%, 68.75% { clip-path: inset(-10% -10% -25% 50% round 12px); }
    100% { clip-path: inset(-10% -10% -25% -10%); }
}
@keyframes rn-left-reveal {
    from { visibility: hidden; }
    to { visibility: visible; }
}
@keyframes rn-open-cover {
    0% { transform: rotateY(0deg); animation-timing-function: ease-in; }
    50% { transform: rotateY(-90deg); animation-timing-function: ease-out; }
    100% { transform: rotateY(-180deg); }
}
/* After the cover lands, the first paper leaf can pass over its inside. */
@keyframes rn-cover-layer {
    0% { z-index: 12; visibility: visible; }
    71.7488789% { z-index: 4; visibility: visible; }
    100% { z-index: 4; visibility: hidden; }
}
@keyframes rn-turn-leaf {
    0% { transform: rotateY(0deg); animation-timing-function: ease-in; }
    50% { transform: rotateY(-90deg); animation-timing-function: ease-out; }
    100% { transform: rotateY(-180deg); }
}
@keyframes rn-front-face {
    0% { visibility: visible; }
    50%, 100% { visibility: hidden; }
}
@keyframes rn-cover-inside-face {
    0% { visibility: hidden; }
    49.3273543% { visibility: visible; }
    100% { visibility: hidden; }
}
@keyframes rn-leaf-back-face {
    0% { visibility: hidden; }
    50% { visibility: visible; }
    100% { visibility: hidden; }
}
/* Hide the completed hinge without flattening its 3D faces. */
@keyframes rn-leaf-finished {
    0% { visibility: visible; }
    100% { visibility: hidden; }
}
@keyframes rn-content-reveal {
    from { opacity: 0; }
    to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
    .rn-ency-book.is-opening,
    .rn-ency-book.is-opening .rn-ency-cover,
    .rn-ency-book.is-opening .rn-ency-stack.left,
    .rn-ency-book.is-opening .rn-ency-slot.left,
    .rn-ency-book.is-opening .rn-ency-spine,
    .rn-ency-book.is-opening .rn-ency-page > * { animation: none !important; }
    .rn-ency-book.is-opening .rn-ency-curl { visibility: visible; }
    .rn-ency-book.is-opening .rn-ency-title a { pointer-events: auto; }
    .rn-ency-opening-cover, .rn-ency-turn-leaf { display: none; }
}

`;

export default function HomePage() {
  const [opening, setOpening] = useState(true);

  useEffect(() => {
    // Keep the decorative layers mounted until every turn has finished.
    const timer = window.setTimeout(() => setOpening(false), 4500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="rn-encyclopedia">
      <style>{CSS}</style>
      <header className="rn-ency-header">
        <Link href="/" className="rn-ency-brand" aria-label="RizalNet home">RizalNet</Link>
      </header>
      <main className="rn-ency-main">
        <div className="rn-ency-intro">
          <h1>Explore the world of José Rizal</h1>
          <p>Select a novel to discover its character network.</p>
        </div>
        <section
          className={`rn-ency-book${opening ? " is-opening" : ""}`}
          aria-label="Encyclopedia of Rizal's novels"
          onFocusCapture={() => setOpening(false)}
          onAnimationEnd={(event) => {
            if (event.animationName === "rn-content-reveal") {
              setOpening(false);
            }
          }}
        >
          <div className="rn-ency-cover" aria-hidden="true" />
          <div className="rn-ency-stack left" aria-hidden="true" />
          <div className="rn-ency-stack right" aria-hidden="true" />
          {novels.map((novel, index) => (
            <div key={novel.id} className={`rn-ency-slot ${index === 0 ? "left" : "right"}`}>
              <article className="rn-ency-page">
                <div className="rn-ency-frame" aria-hidden="true" />
                <span className="rn-ency-curl" aria-hidden="true" />
                <p className="rn-ency-kicker">{novel.subtitle} · {novel.year}</p>
                <h2 className="rn-ency-title">
                  <Link href={`/graph?novel=${novel.id}`} aria-label={`Explore the ${novel.title} character network`}>
                    {novel.title}
                  </Link>
                </h2>
                <p className="rn-ency-author">A novel by José Rizal</p>
                <div className="rn-ency-ornament" aria-hidden="true">❦</div>
                <p className="rn-ency-description">{novel.description}</p>
                <span className="rn-ency-number" aria-hidden="true">{index + 1}</span>
              </article>
            </div>
          ))}
          <div className="rn-ency-spine" aria-hidden="true" />
          {opening && (
            <>
              <div className="rn-ency-opening-cover" aria-hidden="true">
                <div className="rn-ency-cover-front">
                  <span className="rn-ency-cover-small">The works of José Rizal</span>
                  <span className="rn-ency-cover-mark">❦</span>
                  <p className="rn-ency-cover-title">Rizal’s<br />Novels</p>
                  <span className="rn-ency-cover-small">1887 · 1891</span>
                </div>
                <div className="rn-ency-cover-inside" />
              </div>
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="rn-ency-turn-leaf"
                  style={{
                    "--turn-delay": `${1750 + index * 550}ms`,
                    zIndex: 10 - index,
                  } as CSSProperties}
                  aria-hidden="true"
                >
                  <div className="rn-ency-leaf-front" />
                  <div className="rn-ency-leaf-back" />
                </div>
              ))}
            </>
          )}
        </section>
      </main>
      <footer className="rn-ency-foot">
        RizalNet · A Computer Science project · <a href="https://commons.wikimedia.org/wiki/File:Escolta_Manila.jpg" target="_blank" rel="noreferrer">Background: Escolta, Manila (1878), Paul van der Vegt Collection</a>
      </footer>
    </div>
  );
}
