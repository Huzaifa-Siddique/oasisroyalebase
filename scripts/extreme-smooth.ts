import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { simplify } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MODELS_DIR = path.resolve(__dirname, '../public/models');

async function main() {
  await MeshoptSimplifier.ready;

  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': await draco3d.createDecoderModule(),
      'draco3d.encoder': await draco3d.createEncoderModule(),
    });

  const filePath = path.join(MODELS_DIR, 'curry_rice_v2.glb');
  console.log(`Reading ${filePath}...`);
  const document = await io.read(filePath);

  // 1. Extreme Smoothing via Simplification
  console.log('Applying extreme smoothing...');
  await document.transform(
    simplify({
      simplifier: MeshoptSimplifier,
      ratio: 0.05, // Reduce to 5% to obliterate micro-details (ovals)
      error: 0.1   // Higher error tolerance to allow aggressive flattening
    })
  );

  // 2. Fix Materials (Glossiness)
  console.log('Fixing materials (removing plastic look)...');
  document.getRoot().listMaterials().forEach((material) => {
    material.setRoughnessFactor(0.85); // High roughness for matte food look
    material.setMetallicFactor(0.0);   // No metallic shine
  });

  // 3. Fix Scale (Manual scaling factor since we know it's about 1 meter)
  // We will reduce it to 22cm by scaling by 0.22.
  console.log('Scaling down to 22cm...');
  const scene = document.getRoot().getDefaultScene() || document.getRoot().listScenes()[0];
  scene.listNodes().forEach(node => {
    if (!node.getParent()) {
      node.setScale([0.22, 0.22, 0.22]);
    }
  });

  console.log('Writing extremely smoothed model back to disk...');
  await io.write(filePath, document);
  console.log('Done!');
}

main().catch(console.error);
