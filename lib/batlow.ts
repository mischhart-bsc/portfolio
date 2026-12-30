/**
 * batlow by Fabio Crameri (https://www.fabiocrameri.ch/batlow, MIT licence):
 * a perceptually uniform, colour-blind-safe scale made for Earth science.
 * Lightness rises steadily from 0 to 1, so the page gets lighter as it goes.
 */
const LUT =
  "011959021b59031c5a041e5a051f5a06215b07225b07245b08255b09275c0a285c0a2a5c0b2b5c0b2d5d0c2e5d0c2f5d" +
  "0d315d0d325e0d335e0e355e0e365e0e375e0f385f0f395f0f3b5f0f3c5f103d5f103e5f103f60104060114160114260" +
  "114360114460124561124661124761124861134961134a61134b61144c62144d62144e62154f62154f62165062165162" +
  "1752621753621854621855621956621957621a57621b58621b59621c5a621d5b621e5c621e5d621f5d61205e61215f61" +
  "22606123606024616025626026635f27635f28645f2a655e2b655e2c665d2d675d2f675c30685c31695b33695a346a5a" +
  "356a59376b58386c583a6c573b6d563c6d563e6e553f6e54416f53426f5244705245705147715048714f4a724e4c724d" +
  "4d734d4f734c50744b52744a5375495575485776475876465a77455b77455d78445f7843607942627941637a40657a3f" +
  "677b3e687b3e6a7b3d6c7c3c6d7c3b6f7d3a717d39737e38747e38767f37787f367980357b80347d81347f8133818232" +
  "82823184833186833088842f8a842f8c852e8e852e8f862d91862d93872c95872c97882c99882c9b892b9d892b9f892b" +
  "a18a2ba38a2ca58b2ca78b2ca98c2cab8c2dad8c2daf8d2eb18d2fb38e2fb58e30b78e31b98f32bb8f33bd8f34be9035" +
  "c09036c29037c49138c6913ac8913bca923ccb923ecd923fcf9340d19342d29343d49445d69446d89448d9954adb954b" +
  "dd954dde964fe09651e19752e39754e49756e69858e7985ae9995cea995eeb9a60ed9a62ee9b64ef9b67f09c69f19d6b" +
  "f29d6df39e70f49f72f59f74f6a077f7a179f8a17bf8a27ef9a380f9a382faa485faa587fba689fba68cfca78efca890" +
  "fca993fca995fdaa97fdab9afdac9cfdac9efdada0fdaea2fdafa5fdafa7fdb0a9fdb1abfdb2adfdb2affdb3b1fdb4b4" +
  "fdb4b6fdb5b8fdb6bafdb7bcfdb7befdb8c0fdb9c2fdbac4fdbac7fdbbc9fdbccbfdbccdfcbdcffcbed1fcbfd3fcbfd6" +
  "fcc0d8fcc1dafcc2dcfcc3dffcc3e1fcc4e3fcc5e5fbc6e8fbc6eafbc7ecfbc8effbc9f1fbcaf3fbcaf6facbf8faccfa";

export type RGB = [number, number, number];

function at(i: number): RGB {
  return [0, 2, 4].map((o) => parseInt(LUT.slice(i * 6 + o, i * 6 + o + 2), 16)) as RGB;
}

/** Colour of the scale at position t in [0, 1], linearly interpolated. */
export function batlow(t: number): RGB {
  const x = Math.min(1, Math.max(0, t)) * 255;
  const i = Math.min(254, Math.floor(x));
  const f = x - i;
  const a = at(i);
  const b = at(i + 1);
  return a.map((v, k) => Math.round(v + (b[k] - v) * f)) as RGB;
}

export function css(rgb: RGB, alpha = 1): string {
  return alpha === 1 ? `rgb(${rgb.join(" ")})` : `rgb(${rgb.join(" ")} / ${alpha})`;
}

export const batlowCss = (t: number) => css(batlow(t));

/** Where the ink has to switch from light to dark to stay readable. */
export const INK_SWITCH = 0.5;

export const batlowGradient = `linear-gradient(90deg, ${Array.from({ length: 17 }, (_, i) =>
  batlowCss(i / 16),
).join(", ")})`;
