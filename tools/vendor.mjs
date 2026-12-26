// Run from tools/ with npm run vendor. The offline build uses the committed bundle.
import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
const names = `AdditiveBlending BackSide BufferAttribute BufferGeometry Camera CanvasTexture
ConeGeometry DataTexture DepthTexture DoubleSide Float32BufferAttribute LineSegments
LinearFilter Matrix4 Mesh MeshBasicMaterial OrthographicCamera PerspectiveCamera
PlaneGeometry Points RedFormat RepeatWrapping Scene ShaderMaterial SphereGeometry
TextureLoader Vector2 Vector3 WebGLRenderTarget WebGLRenderer InstancedMesh Vector4
Object3D Quaternion Raycaster`.split(/\s+/);
await build({
 stdin:{contents:'export {'+names.join(',')+'} from "three"',resolveDir:process.cwd()},
 globalName:'T',format:'iife',bundle:true,minify:true,legalComments:'eof',
 banner:{js:readFileSync('credits.txt','utf8').trim()},outfile:'../vendor/three-r175.js'
});
