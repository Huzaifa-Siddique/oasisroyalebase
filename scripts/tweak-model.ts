import { NodeIO } from '@gltf-transform/core';
import { bounds } from '@gltf-transform/functions';
import { EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MODELS_DIR = path.resolve(__dirname, '../public/models');

async function main() {
  const io = new NodeIO()
    .registerExtensions([EXTMeshoptCompression, EXTTextureWebP])
    .registerDependencies({
      'draco3d.decoder': await draco3d.createDecoderModule(),
      'draco3d.encoder': await draco3d.createEncoderModule(),
    });

  const filePath = path.join(MODELS_DIR, 'curry_rice_v2.glb');
  console.log(`Reading ${filePath}...`);
  const document = await io.read(filePath);

  // 1. Fix Materials (Glossiness)
  console.log('Fixing materials (removing plastic look)...');
  document.getRoot().listMaterials().forEach((material) => {
    material.setRoughnessFactor(0.85); // High roughness for matte food look
    material.setMetallicFactor(0.0);   // No metallic shine
  });

  // 2. Fix Scale (22cm)
  console.log('Calculating bounding box for scaling...');
  const scene = document.getRoot().getDefaultScene() || document.getRoot().listScenes()[0];
  const bbox = bounds(scene);
  const size = [
    bbox.max[0] - bbox.min[0],
    bbox.max[1] - bbox.min[1],
    bbox.max[2] - bbox.min[2]
  ];
  
  const maxDim = Math.max(...size);
  console.log(`Current max dimension: ${maxDim.toFixed(4)} meters`);
  
  const targetSize = 0.22; // 22cm
  const scaleFactor = targetSize / maxDim;
  console.log(`Scaling by factor: ${scaleFactor.toFixed(4)} to reach 22cm...`);

  scene.listNodes().forEach(node => {
    if (!node.getParent()) { // Scale root nodes
      const currentScale = node.getScale();
      node.setScale([
        currentScale[0] * scaleFactor, 
        currentScale[1] * scaleFactor, 
        currentScale[2] * scaleFactor
      ]);
    }
  });

  console.log('Writing tweaked model back to disk...');
  await io.write(filePath, document);
  console.log('Done!');
}

main().catch(console.error);
