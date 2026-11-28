// v8.0: access to the face atlas through a function – in the build it is read lazily from a data block
import { FACE_ATLAS } from './faces.js';
export const faceAtlas = () => FACE_ATLAS;
