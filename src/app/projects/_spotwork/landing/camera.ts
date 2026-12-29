// How a tile frames part of the prototype's window (live-demo.tsx).

export type Size = { width: number; height: number };
export type Box = Size & { x: number; y: number };
export type View = { scale: number; x: number; y: number };

/** `window` filling `room`, from its top left. */
export const wholeView = (room: Size, window: Size): View => ({
  scale: Math.max(room.width / window.width, room.height / window.height),
  x: 0,
  y: 0,
});

/**
 * `window` scaled and moved for `part` of it to show whole and centred in `room`, `margin` round it, never larger than
 * life, nor with the window's edge inside the room.
 */
export function viewOf(room: Size, window: Size, part: Box, margin = 0): View {
  const fit = Math.min((room.width - 2 * margin) / part.width, (room.height - 2 * margin) / part.height, 1);
  const scale = Math.max(fit, wholeView(room, window).scale);
  const along = (roomSize: number, windowSize: number, start: number, size: number) =>
    Math.min(0, Math.max(roomSize - windowSize * scale, roomSize / 2 - (start + size / 2) * scale));
  return {
    scale,
    x: along(room.width, window.width, part.x, part.width),
    y: along(room.height, window.height, part.y, part.height),
  };
}
