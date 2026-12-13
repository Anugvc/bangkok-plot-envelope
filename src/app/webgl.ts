// MapLibre GL 6 needs WebGL2 (it has no WebGL1 fallback). Check before creating the map, so a
// browser without it gets an explanation instead of a blank page.
export function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
