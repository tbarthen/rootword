import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions'; import draco from 'draco3dgltf'; import fs from 'node:fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco.createDecoderModule()});
for(const f of fs.readdirSync('../si').filter(f=>f.endsWith('.glb'))) try{ const d=await io.read('../si/'+f); for(const e of d.getRoot().listExtensionsUsed()) if(/draco/.test(e.extensionName)) e.dispose(); await io.write('../si2/'+f,d); }catch(e){ console.log(f,String(e).slice(0,90)); }
