// GRAFIKA: tekstury ze zdjęć, detal materiałów, cienie kontaktowe (AO), snopy światła
const Gfx = {
  beam: { value: 0 }, cone: { value: 0 }, im: {},
  async load(tex) {
    const tl = new T.TextureLoader(); await Promise.all(Object.keys(ASSETS2).map(async k => { if (k.startsWith('tw')) { const i = new Image(); i.src = ASSETS2[k]; await i.decode(); this.im[k] = i; return; } const t = tex[k] = await tl.loadAsync(ASSETS2[k]); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (k.endsWith('D')) t.colorSpace = T.SRGBColorSpace; })); this.tex = tex;
  },
  // tekstura z alfą, w której przezroczyste piksele mają kolor gałęzi (bez ciemnych obwódek z daleka)
  leaf(w, h, draw, rgb) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g, w, h); const d = g.getImageData(0, 0, w, h).data, o = new Uint8Array(d.length); for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255, q = Math.min(1, a * 1.6); for (let k = 0; k < 3; k++) o[i + k] = d[i + k] * q + rgb[k] * (1 - q); o[i + 3] = d[i + 3]; }
    const t = new T.DataTexture(o, w, h, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace; t.flipY = true; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
  },
  // liście: miękkie krawędzie przez MSAA, a na niskiej jakości zwykłe wycinanie
  foliage(o, cut) { const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .95, ...o }); if (cfg.q) { m.alphaToCoverage = true; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a=clamp(diffuseColor.a*1.35,0.,1.);if(diffuseColor.a<.1)discard;'); }; } else m.alphaTest = cut; m.userData.depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: o.map, alphaTest: cut, side: T.DoubleSide }); return m; },
  // detal ze zdjęć nakładany na ściany wg położenia w świecie; mk: maska szyb, h: cokół, zacieki i śnieg przy ziemi
  detail(m, D, N, sc, str, gain, mk, h) {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { tDt: { value: D }, tDn: { value: N }, tMk: { value: mk || null } });
      s.vertexShader = 'varying vec3 vWp,vWn;' + (h ? 'attribute float aH;varying float vH;' : '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vWn=mat3(modelMatrix)*normal;' + (h ? 'vH=aH;' : ''));
      s.fragmentShader = `varying vec3 vWp,vWn;${h ? 'varying float vH;' : ''}uniform sampler2D tDt,tDn,tMk;float gGl;vec2 gQ;\n` + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
vec3 wN=vWn/max(length(vWn),1e-4);gQ=(abs(wN.y)>.7?vWp.xz:vec2(dot(vWp.xz,vec2(-wN.z,wN.x)/max(length(wN.xz),1e-4)),vWp.y))*${sc.toFixed(3)};gGl=${mk ? 'texture2D(tMk,vMapUv).r' : '0.'};
vec3 dD=texture2D(tDt,gQ).rgb*${gain.toFixed(2)};${gain > 1.8 ? 'dD=mix(texture2D(tDt,gQ,4.).rgb*' + gain.toFixed(2) + ',dD,.3);' : ''}float dB=texture2D(tDt,gQ*.17+.3).g*${gain.toFixed(2)};diffuseColor.rgb*=mix(dD*(.72+.28*dB),vec3(1.),gGl);
${h ? `float hh=vH+(dB-1.)*.35;if(vH<.5&&vH>-3.)diffuseColor.rgb=mix(vec3(.17,.165,.16)*dD,diffuseColor.rgb,smoothstep(.44,.47,vH));diffuseColor.rgb*=mix(.62,1.,smoothstep(.3,1.9,hh));diffuseColor.rgb=mix(vec3(.80,.85,.92),diffuseColor.rgb,smoothstep(-.02,.2,hh+.05));` : ''}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.05,gGl);')
        .replace('#include <normal_fragment_maps>', `vec3 dn=texture2D(tDn,gQ).xyz*2.-1.;vec3 tw=vec3(-wN.z,0.,wN.x)/max(length(wN.xz),1e-4);float dc=${(str).toFixed(2)}/(1.+length(cameraPosition-vWp)*.05)*(1.-gGl);
normal=normalize((viewMatrix*vec4(normalize(wN+(tw*dn.x+vec3(0.,1.,0.)*dn.y)*dc),0.)).xyz)*(gl_FrontFacing?1.:-1.);`);
    }; m.customProgramCacheKey = () => 'dt' + [sc, str, gain, !!mk, !!h]; return m;
  },
  // ziarno skóry/plastiku we wnętrzu, widoczne tylko z bliska
  grain(m) {
    if (!this.tex || m.normalMap) return m; const N = this.tex.leaN; m.onBeforeCompile = s => {
      s.uniforms.tLe = { value: N }; s.vertexShader = 'varying vec3 vOp,vOn,vA,vB,vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOp=position;vOn=normal;vA=normalMatrix[0];vB=normalMatrix[1];vC=normalMatrix[2];');
      s.fragmentShader = 'varying vec3 vOp,vOn,vA,vB,vC;uniform sampler2D tLe;float gW;\nfloat gh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}\n' + s.fragmentShader
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 ga=abs(vOn);vec2 gq=ga.x>ga.y&&ga.x>ga.z?vOp.zy:ga.y>ga.z?vOp.xz:vOp.xy;gW=smoothstep(2.2,.5,length(vViewPosition));if(gW>.01){float e=.35,s0=430.,k=gn(gq*s0)+.5*gn(gq*s0*2.3);vec2 gg=vec2(gn((gq+vec2(e/s0,0.))*s0)+.5*gn((gq+vec2(e/s0,0.))*s0*2.3)-k,gn((gq+vec2(0.,e/s0))*s0)+.5*gn((gq+vec2(0.,e/s0))*s0*2.3)-k);vec2 gl2=texture2D(tLe,gq*3.).xy*2.-1.;gg=-gg*.13*gW+gl2*.35*gW;vec3 go=ga.x>ga.y&&ga.x>ga.z?vec3(0.,gg.y,gg.x):ga.y>ga.z?vec3(gg.x,0.,gg.y):vec3(gg,0.);normal=normalize(normal+vA*go.x+vB*go.y+vC*go.z);}`);
    }; return m;
  },
  // blask lampy: odsunięty ku kamerze, żeby nie wcinał się w blachę
  flare(map, color) { const m = new T.SpriteMaterial({ map, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <logdepthbuf_vertex>', '#include <logdepthbuf_vertex>\nvec4 zz=projectionMatrix*vec4(mvPosition.xy,min(mvPosition.z+.55,-.1),1.);gl_Position.z=zz.z/zz.w*gl_Position.w;'); }; return m; },
  // --- snopy: latarnia i reflektory
  coneMat(col, k, pw, ax) { return new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(col) }, k }, vertexShader: `varying float h,f,d,g;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vec4 v=modelViewMatrix*p;n=normalize(normalMatrix*n);f=abs(dot(n,normalize(-v.xyz)));h=uv.y;d=-v.z;g=${ax ? '1.-smoothstep(-.1,.45,dot(normalize((modelViewMatrix*vec4(0.,0.,0.,1.)).xyz),-normalize(normalMatrix*vec3(1.,0.,0.))))' : '1.'};gl_Position=projectionMatrix*v;}`, fragmentShader: `varying float h,f,d,g;uniform vec3 c;uniform float k;void main(){float a=pow(clamp(h,0.,1.),${pw})*pow(clamp(f,0.,1.),2.4)*k*smoothstep(.3,2.5,d)*smoothstep(170.,60.,d)*g;gl_FragColor=vec4(c*a,1.);}` }); },
  lampCone() { return [new T.ConeGeometry(5.2, 8.2, 28, 1, true).translate(1.7, 4.25, 0), this.coneMat(0xff9a48, this.cone, '1.6')]; },
  beams(R, S) { const g = new T.Group(), ge = this._bg || (this._bg = new T.ConeGeometry(2.3, 13, 24, 1, true).scale(1, 1, .8).translate(0, -6.5, 0).rotateZ(Math.PI / 2 - .03)), m = this._bm || (this._bm = this.coneMat(0xdfe6f2, this.beam, '3.', true)); ge.boundingSphere || ge.computeBoundingSphere(); for (const s of [-1, 1]) { const q = new T.Mesh(ge, m); q.position.copy(S([R.H[0][0] + .06, R.H[0][1], R.H[0][2] * s])); q.scale.set(1, .55, 1); q.renderOrder = 3; g.add(q); } return g; },
  apply(t) { this.cone.value = t.lamp * .20 * (cfg.snow ? 1.5 : 1); this.beam.value = t.lamp ? .10 * (cfg.snow ? 1.6 : 1) : 0; if (World.porchM) World.porchM.opacity = .8 * t.lamp; },
  // --- AO z bufora głębi: zagłębienia, styk kół i ścian z ziemią
  ao() {
    const cam2 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new T.Mesh(new T.PlaneGeometry(2, 2)), sc = new T.Scene(); q.frustumCulled = false; sc.add(q); const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', A = new T.WebGLRenderTarget(4, 4, { depthBuffer: false });
    const U = { tD: { value: null }, pr: { value: new T.Vector4() }, rs: { value: new T.Vector2() }, nf: { value: new T.Vector2() } };
    const m1 = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: vs, fragmentShader: `varying vec2 u;uniform sampler2D tD;uniform vec4 pr;uniform vec2 rs,nf;
float lz(vec2 p){float d=texture2D(tD,p).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
vec3 P(vec2 p){float z=lz(p);return vec3((p*2.-1.)*pr.xy*z,-z);}
void main(){vec3 p=P(u);float z=-p.z;if(z>110.){gl_FragColor=vec4(1.);return;}vec2 e=1./rs;
vec3 r=P(u+vec2(e.x,0.))-p,l=p-P(u-vec2(e.x,0.)),t=P(u+vec2(0.,e.y))-p,b=p-P(u-vec2(0.,e.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b,n=normalize(cross(dx,dy));
float R=clamp(.05+z*.075,.05,.95),pxr=R/(z*pr.y)*.5,o=0.,a0=(mod(floor(gl_FragCoord.x),4.)*4.+mod(floor(gl_FragCoord.x)*2.+floor(gl_FragCoord.y),4.))/16.*6.283;vec2 as=vec2(pr.y/pr.x,1.);
for(int i=0;i<18;i++){float f=(float(i)+.5)/18.,a=a0+float(i)*2.39996;vec2 q=u+vec2(cos(a),sin(a))*as*pxr*sqrt(f)*1.;vec3 v=P(q)-p;float d2=dot(v,v);o+=max(dot(v,n)/sqrt(d2+1e-6)-.10,0.)*smoothstep(R*R*1.7,0.,d2);}
float ao=1.-o/18.*2.3;ao=mix(clamp(ao,0.,1.),1.,smoothstep(45.,110.,z));gl_FragColor=vec4(ao,clamp(z/110.,0.,1.),0.,1.);}` });
    const m2 = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tA: { value: A.texture }, rs: U.rs, tD: U.tD, nf: U.nf, iv: { value: new T.Matrix4() }, pv: { value: new T.Matrix4() }, ci: { value: new T.Matrix4() }, mb: { value: 0 }, nz: { value: 1.5 } }, vertexShader: vs, fragmentShader: `varying vec2 u;uniform sampler2D tC,tA,tD;uniform vec2 rs,nf;uniform mat4 iv,pv,ci;uniform float mb,nz;
vec3 bl(vec4 k){float d=texture2D(tD,u).r,z=nf.x*nf.y/(nf.y-d*(nf.y-nf.x));if(mb<.01||z<nz)return k.rgb;vec4 w=iv*vec4(u*2.-1.,d*2.-1.,1.);w/=w.w;vec3 c=(ci*w).xyz;if(abs(c.x)<2.5&&abs(c.z)<1.15&&c.y>.06&&c.y<1.7)return k.rgb;vec4 p=pv*w;vec2 v=(u-(p.xy/p.w*.5+.5))*mb;float L=length(v);if(L<.0008||p.w<=0.)return k.rgb;v*=min(1.,.045/L);float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;vec3 s=k.rgb;float n=1.;for(int i=0;i<18;i++){vec2 q=u+v*((float(i)+j*.6+.5)/18.-.5);float e=texture2D(tD,q).r;if(nf.x*nf.y/(nf.y-e*(nf.y-nf.x))<nz)continue;vec3 a=texture2D(tC,q).rgb;if(any(isnan(a)))continue;s+=min(a,vec3(60.));n+=1.;}return s/n;}
void main(){vec2 e=1./rs;vec2 c=texture2D(tA,u).rg;float s=0.,w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 q=texture2D(tA,u+(vec2(float(i),float(j))-1.5)*e).rg;float k=1./(1.+abs(q.g-c.g)*900.);s+=q.r*k;w+=k;}float a=s/w;vec4 k=texture2D(tC,u);if(any(isnan(k.rgb))||any(isinf(k.rgb)))k=vec4(0.);k.rgb=clamp(k.rgb,0.,200.);k.rgb=bl(k);float l=dot(k.rgb,vec3(.33));a=mix(a,1.,smoothstep(1.2,4.,l));gl_FragColor=vec4(k.rgb*mix(vec3(.02),vec3(1.),a*a*.55+a*.45),1.);}` });
    return { dt: 1 / 60, enabled: true, needsSwap: true, clear: false, renderToScreen: false, setSize(w, h) { A.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); U.rs.value.set(Math.ceil(w / 2), Math.ceil(h / 2)); }, dispose() { }, render(r, wb, rb) { U.tD.value = rb.depthTexture; const th = Math.tan(cam.fov * Math.PI / 360); U.pr.value.set(th * cam.aspect, th, 0, 0); U.nf.value.set(cam.near, cam.far); q.material = m1; r.setRenderTarget(A); r.render(sc, cam2); m2.uniforms.tC.value = rb.texture; { const mu = m2.uniforms, now = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), p = this.pp || cam.position; mu.iv.value.copy(now).invert(); mu.pv.value.copy(this.pm || now); mu.mb.value = cfg.q > 1 && playing && p.distanceTo(cam.position) < 4 ? clamp(this.dt / Math.max(this.fd || .016, .002), .4, 1.6) * .55 : 0; mu.nz.value = camMode === 0 ? 1.7 : .3; mu.ci.value.copy(model.root.matrixWorld).invert(); this.pm = now; this.pp = cam.position.clone(); const t = performance.now(); this.fd = (t - (this.lt || t - 16)) / 1000; this.lt = t; } q.material = m2; r.setRenderTarget(wb); r.render(sc, cam2); } };
  },
  // zdjęcie drzewa z bliska jako płaski obraz do lasu w oddali
  impostor(geo, mat, w, h) { const rt = new T.WebGLRenderTarget(512, 870, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), sc = new T.Scene(), c = new T.OrthographicCamera(-w / 2, w / 2, h, 0, -10, 20), m = new T.MeshBasicMaterial({ map: mat.map, vertexColors: true, alphaTest: .35, side: T.DoubleSide }), tr = new T.Mesh(new T.CylinderGeometry(.05, .19, 8.5, 6).translate(0, 4.25, 0), new T.MeshBasicMaterial({ color: 0x3a2c22 })); sc.add(new T.Mesh(geo, m), tr); const cc = new T.Color(), a = R.getClearAlpha(), tm = R.toneMapping; R.getClearColor(cc); R.setClearColor(0x343d38, 0); R.toneMapping = T.NoToneMapping; R.setRenderTarget(rt); R.clear(); R.render(sc, c); R.setRenderTarget(null); R.setClearColor(cc, a); R.toneMapping = tm; rt.texture.anisotropy = 4; return rt.texture; },
  // odbicia otoczenia w lakierze i szybach: sześć ścian kostki, po jednej na klatkę
  probe() {
    if (!this.cc) { const rt = this.crt = new T.WebGLCubeRenderTarget(192, { type: T.HalfFloatType, generateMipmaps: false }); this.cc = new T.CubeCamera(.3, 180, rt); this.cc.coordinateSystem = R.coordinateSystem; this.cc.updateCoordinateSystem(); scene.add(this.cc); this.ci = 0; }
    const i = this.ci++; if (i > 8) { this.ci = 0; return; } if (i > 6) return; if (i === 6) { if (!this.pg) this.pg = new T.PMREMGenerator(R); const old = this.per, n = this.per = this.pg.fromCubemap(this.crt.texture), first = !old || this.pmm !== model; if (first) { this.pmm = model; this.pml = []; model.root.traverse(o => { const m = o.material; if (o.isMesh && m && m.isMeshStandardMaterial && (m === model.paint || m.roughness < .5) && !this.pml.includes(m)) this.pml.push(m); }); } for (const m of this.pml) { m.envMap = n.texture; m.envMapIntensity = 1; if (first) m.needsUpdate = true; } if (old) old.dispose(); return; }
    if (i === 0) { this.cc.position.set(me.x, me.y + .95, me.z); this.cc.updateMatrixWorld(true); } const v = model.root.visible, sh = R.shadowMap.autoUpdate, sn = FX.snow.visible, a = R.info.autoReset; model.root.visible = FX.snow.visible = false; const hi = Lt.head.intensity, bi = Lt.brake.intensity; Lt.head.intensity *= .06; Lt.brake.intensity = 0; R.shadowMap.autoUpdate = false; R.setRenderTarget(this.crt, i); R.clear(); R.render(scene, this.cc.children[i]); R.setRenderTarget(null); model.root.visible = v; FX.snow.visible = sn; Lt.head.intensity = hi; Lt.brake.intensity = bi; R.shadowMap.autoUpdate = sh;
  },
  // rękaw kurtki: fałdy, mankiet; długość 1 wzdłuż osi Y (dłoń przy 0)
  sleeve() {
    if (this._sl) return this._sl; const p = []; for (let i = 0; i <= 44; i++) { const t = i / 44, cuff = t < .09 ? .0025 + .002 * Math.sin(t * 90) : 0; p.push(new T.Vector2(lerp(.034, .062, Math.pow(t, .8)) + cuff, t)); } p.unshift(new T.Vector2(.026, .004)); const g = new T.LatheGeometry(p, 36), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), an = Math.atan2(z, x); if (y < .09) continue; const f = Math.sin(y * 46 + Math.sin(an * 2) * 1.6) * .5 + Math.sin(y * 27 - an * 1.7) * .5, k = 1 + f * .075 * sstep(.09, .2, y) * (1 - .4 * y); a.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 1, u.getY(i) * 1.8); return this._sl = g;
  }
};
