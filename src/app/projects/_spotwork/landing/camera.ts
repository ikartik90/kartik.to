// How a tile frames a piece of the prototype's window (live-demo.tsx).

export type Size = { width: number; height: number };
export type Box = Size & { x: number; y: number };
export type View = { scale: number; x: number; y: number };

/** `window` filling `room`, from its top left. */
export const wholeView = (room: Size, window: Size): View => ({
  scale: Math.max(room.width / window.width, room.height / window.height),
  x: 0,
  y: 0,
});

/** The window scaled and moved for `part` of it to show whole and centred in `room`. */
export function viewOf(room: Size, part: Box): View {
  const scale = Math.min(room.width / part.width, room.height / part.height);
  return {
    scale,
    x: room.width / 2 - (part.x + part.width / 2) * scale,
    y: room.height / 2 - (part.y + part.height / 2) * scale,
  };
}
