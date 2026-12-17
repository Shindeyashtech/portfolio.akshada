/** Mutable input state shared between DOM listeners and the render loop (no re-renders). */
export const input = {
  px: 0, // pointer x  -1..1 (mouse only)
  py: 0,
  yawDrag: 0, // touch horizontal drag, decays back to 0
  dragMoved: 0, // distance moved during the current/last press — used to ignore clicks after drags
}
