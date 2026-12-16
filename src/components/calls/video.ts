/**
 * Put VP8 first among the video formats of an offer we received.
 * The side that starts a call decides the format, and the Android app lists H264 level 3.1 first: made for 1280×720 and
 * decoded there only by the phone's own chip, so a laptop screen shared into a call the phone started stayed black.
 * Every browser and phone handles VP8 in software, at any size.
 */
export function preferVp8(offer: RTCSessionDescriptionInit): RTCSessionDescriptionInit {
  if (!offer.sdp) return offer;
  const sdp = offer.sdp.split(/(?=^m=)/m).map((section) => {
    if (!section.startsWith("m=video")) return section;
    const vp8 = [...section.matchAll(/^a=rtpmap:(\d+) VP8\/90000/gim)].map((m) => m[1]!);
    if (!vp8.length) return section;
    const resend = [...section.matchAll(/^a=fmtp:(\d+) apt=(\d+)/gm)].filter((m) => vp8.includes(m[2]!)).map((m) => m[1]!);
    const first = [...vp8, ...resend];
    return section.replace(/^(m=video \S+ \S+) ([\d ]+)/, (_line, head: string, types: string) =>
      [head, ...first, ...types.trim().split(" ").filter((t) => !first.includes(t))].join(" "));
  }).join("");
  return { type: offer.type, sdp };
}

/** Screen share: keeps the screen's own shape, but no bigger than a phone can decode. */
export const SCREEN_CAPTURE: DisplayMediaStreamOptions = {
  video: { width: { max: 1920 }, height: { max: 1080 }, frameRate: { ideal: 15, max: 30 } },
  audio: false,
};
