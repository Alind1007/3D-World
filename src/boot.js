Promise.all(assets.map(url=>url?new T.TextureLoader().loadAsync(url):null)).then(tex=>{
 seed=257;maps=tex;let noise=new T.DataTexture(Uint8Array.from({length:65536},()=>R(0,256)),256,256,T.RedFormat);
 noise.magFilter=noise.minFilter=T.LinearFilter;noise.needsUpdate=true;maps[13]=noise;
 for(let m of maps){m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=2}
 build(2);window.onresize=resize;wake();requestAnimationFrame(render)
}).catch(e=>{loader.textContent='Unable to load the scene. Check WebGL 2 support.';console.error(e)});
