// Der Raum: Block und Kugel auf einer Fläche aus Ochsenblut, darunter liegen die Arbeiten als dicke Tafeln. Eine Kugel, ein Weg.
// Licht, Stoffe und Blick stammen unverändert aus der freigegebenen Vorlage (marke/logo/tiefe/raum.js, „kugel“).
// Wo Tafel, Kugel und Text stehen, bestimmt allein das CSS: Der Raum misst #zeichen, .bild und .ort und baut sich danach auf.
import { AmbientLight, BoxGeometry, Color, DataTexture, DirectionalLight, ExtrudeGeometry, Group, InstancedBufferAttribute, InstancedMesh, LinearMipmapLinearFilter, Matrix3, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshPhysicalMaterial, NoToneMapping, Path, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Scene, ShaderChunk, ShadowMaterial, Shape, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3, VideoTexture, WebGLRenderer } from 'three';
import { ABSTAND, BUEHNE, DATEN, DICK, FARBEN, FELD, KUGEL_Z, LICHT, R, RASTER, RUHE, TEILE, TIEF, WAND_Z, ZIEL, abstand, auge, druck, tiefe, umrisse } from './koerper.mjs';

// Weg in Haltepunkten: 0 Einstieg, 1 Kugel unterwegs, ab 2 die Arbeiten, danach rollt sie zurück in das Zeichen im Kopf.
// Der erste Abschnitt ist kürzer zu scrollen als seine zwei Schritte (ERST), damit die erste Arbeit früh da ist.
const ERST = 1.5;
const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), misch = (a, b, t) => a + (b - a) * t, weich = (t) => t * t * (3 - 2 * t);
// cubic-bezier(.6,0,.1,1), die Kurve der Kugel: schwer anfahren, präzise ankommen
const bahn = (t) => { if (t <= 0) return 0; if (t >= 1) return 1; let u = t; for (let i = 0; i < 7; i++) { const w = 1 - u, x = 1.8 * w * w * u + .3 * w * u * u + u ** 3 - t, d = 1.8 * w * w - 3 * w * u + 2.7 * u * u; u = klemm(u - x / d); } return u * u * (3 - 2 * u); };
const LIEGT = WAND_Z + R; // Mitte der Kugel, wenn sie auf der Fläche rollt
const LAENGE = (n) => n + ERST, stelle = (w) => (w < ERST ? w * 2 / ERST : w + 2 - ERST); // Scrollweg in Haltepunkte
const luft = () => new Promise((r) => setTimeout(r)); // zwischen den Aufbauschritten kommt der Browser zum Zug

export async function raum(leinwand, arbeiten, { zeichen, kopf, lage, flaeche, heim, grund } = {}) {
  const G = new WebGLRenderer({ canvas: leinwand, antialias: true, powerPreference: 'high-performance' });
  G.outputColorSpace = SRGBColorSpace; G.toneMapping = NoToneMapping; G.shadowMap.enabled = true; G.shadowMap.type = PCFShadowMap; G.shadowMap.autoUpdate = false; await luft();
  const szene = new Scene(), kam = new PerspectiveCamera(24, 1, 100, 6000); szene.background = new Color(grund);
  szene.add(new AmbientLight('#fff', 1.15));
  const sonne = new DirectionalLight('#fff', 2.58); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow, { radius: 3, normalBias: .6, bias: -.0006 }); Object.assign(sonne.shadow.camera, { near: 50, far: 900 }); szene.add(sonne, sonne.target);
  const matt = (c, o = {}) => new MeshLambertMaterial({ color: c, ...o }), vorn = matt(FARBEN.front), seite = matt(FARBEN.seite, { emissive: FARBEN.seite, emissiveIntensity: .32 });
  function koerper(ringe, stoff = vorn) {
    const linie = (z, l) => { l.forEach(([x, y], i) => (i ? z.lineTo(x, y) : z.moveTo(x, y))); z.closePath(); return z; }, f = linie(new Shape(), ringe[0]); f.holes = ringe.slice(1).map((l) => linie(new Path(), l));
    const g = new ExtrudeGeometry(f, { depth: DICK, bevelEnabled: true, bevelThickness: .7, bevelSize: .5, bevelOffset: -.5, bevelSegments: 3 }).translate(0, 0, -DICK), n = new Mesh(g, [stoff, seite]); n.castShadow = n.receiveShadow = true; return n;
  }
  const block = new Group(), [, , N, T] = TEILE.map((d) => { const k = koerper(umrisse(d)); block.add(k); return k; }); szene.add(block);
  // Weiches Licht für die Kugel: ein großes Fenster links oben, sonst ruhig
  const fenster = () => { const s = new Scene(); s.background = new Color('#2a1418'); for (const [f, k, p] of [['#fff', 4, [-7, 8, 9]], ['#8fb0be', .1, [9, -6, 4]]]) { const m = new Mesh(new PlaneGeometry(9, 7), new MeshBasicMaterial({ color: f })); m.material.color.multiplyScalar(k); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); } const q = new PMREMGenerator(G), t = q.fromScene(s, .02).texture; q.dispose(); return t; };
  await luft();
  const ball = new Mesh(new SphereGeometry(R, 96, 64), new MeshPhysicalMaterial({ color: FARBEN.kugel, roughness: .7, specularIntensity: .4, clearcoat: .55, clearcoatRoughness: .22, envMap: fenster(), envMapIntensity: .32 })); ball.castShadow = ball.receiveShadow = true; szene.add(ball);
  // Das Licht reist mit der Kugel: Aus jedem Blick sieht sie aus wie im Einstieg. Schatten anderer Körper fallen nur dort auf sie.
  const licht = { kugelLicht: { value: new Vector3() }, kugelDreh: { value: new Matrix3() }, kugelSchatten: { value: 1 } };
  ball.material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, licht); s.fragmentShader = 'uniform vec3 kugelLicht; uniform mat3 kugelDreh; uniform float kugelSchatten;\n' + s.fragmentShader
      .replace('#include <lights_fragment_begin>', ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', '$& directLight.direction = kugelLicht;').replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*);/, 'directLight.color *= mix( 1.0, $1, kugelSchatten );'))
      .replace('#include <envmap_physical_pars_fragment>', ShaderChunk.envmap_physical_pars_fragment.replaceAll('envMapRotation *', 'kugelDreh *').replace(/(vec4 envMapColor = textureLod\( envMap, kugelDreh \* reflectVec[^;]*;)/, '$1 envMapColor.rgb *= smoothstep( 0.0, 0.6, dot( viewDir, normal ) );'));
  };
  const wand = new Mesh(new PlaneGeometry(6000, 6000), new ShadowMaterial({ color: '#000', opacity: .5 })); wand.position.z = WAND_Z; wand.receiveShadow = true; szene.add(wand); await luft();
  // Die Bühne im Einstieg: Vorderseiten genau in der Farbe der Fläche, damit das glatte Relief nahtlos in sie übergeht
  const deck = new ShadowMaterial(); deck.transparent = false; deck.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute float ton; varying float vTon;\n' + s.vertexShader.replace('#include <begin_vertex>', '$&\n vTon = ton;');
    s.fragmentShader = 'varying float vTon;\n' + s.fragmentShader.replace(/gl_FragColor = .*;/, `gl_FragColor = vec4( vec3( ${BUEHNE.oben.map((c) => (c / 255).toFixed(5)).join(', ')} ) * vTon * ( 0.5 + 0.5 * getShadowMask() ), 1.0 );`).replace('#include <colorspace_fragment>', '');
  };
  const flanke = (c) => new MeshBasicMaterial({ color: c }), quader = new BoxGeometry(RASTER, RASTER, TIEF + 14).translate(0, 0, -(TIEF + 14) / 2); quader.groups.pop();
  const VIELE = 260, relief = new InstancedMesh(quader, [flanke(BUEHNE.rechts), flanke(BUEHNE.links), flanke(BUEHNE.kopf), flanke(BUEHNE.unten), deck], VIELE), ton = new InstancedBufferAttribute(new Float32Array(VIELE), 1), platz = new Matrix4(); quader.setAttribute('ton', ton); relief.frustumCulled = false; relief.castShadow = relief.receiveShadow = true; szene.add(relief);
  let felder = [], uhr = 0, wellt = true, zeigerAn = 0; const hand = [0, 0];

  /* Filme: erst das Standbild, der Film kommt, wenn die Kamera hinfährt */
  const leer = new DataTexture(new Uint8Array([59, 10, 23, 255]), 1, 1); leer.colorSpace = SRGBColorSpace; leer.needsUpdate = true;
  const alsTextur = (v) => { const x = new VideoTexture(v); x.colorSpace = SRGBColorSpace; x.generateMipmaps = true; x.minFilter = LinearMipmapLinearFilter; x.anisotropy = 8; return x; };
  const lader = new TextureLoader(), schirme = new Map(), schatten = new ShadowMaterial({ color: '#000', opacity: .5 });
  function schirm(i, art) {
    const k = i + art; if (schirme.has(k)) return schirme.get(k); const name = `${arbeiten[i].art}-${art}`, stoff = new MeshBasicMaterial({ map: leer, toneMapped: false }), o = { stoff }; let v = null, film = null, an = false;
    o.lade = () => { if (an) return; an = true; lader.load(`/arbeiten/${name}-${art === 'm' ? 585 : 1600}.webp`, (x) => { if (film) return; x.colorSpace = SRGBColorSpace; x.anisotropy = 8; stoff.map = x; stoff.needsUpdate = true; wach(); }); };
    o.spiele = (ja) => { if (!ja) { v?.pause(); return; }
      if (!v) { v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `/filme/${name}.mp4` }); v.setAttribute('playsinline', '');
        const je = () => { film ||= alsTextur(v); if (stoff.map !== film) { stoff.map = film; stoff.needsUpdate = true; /* Filme entschlüsselt der Shader anders als Bilder */ } film.needsUpdate = true; wach(); v.requestVideoFrameCallback?.(je); };
        if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(je); else v.addEventListener('timeupdate', je); }
      if (v.paused) v.play().catch(() => {}); };
    schirme.set(k, o); return o;
  }
  const MASSE = { d: 1.6, w: 1440 / 594, m: 390 / 844, wm: 480 / 616 };

  /* Aufbau: Kamera, Tafeln und Weg der Kugel aus den gemessenen Kästen */
  let B = 0, H = 0, stand = [], tafeln = [], punkte = [], laengen = [], marken = [], ziel = 0, p = 0, zx = 0, zy = 0, mx = 0, my = 0, laeuft = false, sichtbar = true, bewegt = true, pause = false, klein = false;
  const held = { kopf: new Matrix4(), licht: new Vector3(), blick: new Vector3() }, dreh = new Quaternion(), v2 = new Vector3(), m4 = new Matrix4(), m5 = new Matrix4();
  const v = new Vector3(), tan = (k, d) => H / 2 / k / d;
  function kamera(s, dx = 0, dy = 0) { // s: Punkt o, Winkel a b, Abstand d, Öffnung t, Verschiebung des Objektivs sx sy. f: 0 dreht den Blick, 1 schaut gerade, dann bleiben Vorderseiten rechteckig und nur die Seitenflächen zeigen sich
    const e = auge(s.a + dx, s.b + dy, s.d, s.o); kam.position.set(...e); kam.lookAt(s.o[0] + ZIEL[0] + (e[0] - s.o[0]) * s.f, s.o[1] + ZIEL[1] + (e[1] - s.o[1]) * s.f, ZIEL[2]); kam.fov = Math.atan(s.t) * 360 / Math.PI; kam.aspect = B / H; kam.updateProjectionMatrix(); const m = kam.projectionMatrix; m.elements[8] = -s.sx; m.elements[9] = -s.sy; kam.projectionMatrixInverse.copy(m).invert(); kam.updateMatrixWorld();
  }
  const aufBild = (x, y, z) => { v.set(x, y, z).project(kam); return [(v.x + 1) * B / 2, (1 - v.y) * H / 2]; };
  const aufFlaeche = (px, py, z) => { v.set(px / B * 2 - 1, 1 - py / H * 2, .5).unproject(kam).sub(kam.position); const t = (z - kam.position.z) / v.z; return [kam.position.x + v.x * t, kam.position.y + v.y * t]; };
  // Kasten eines Elements im Fenster, ohne die Verschiebung, die der Raum selbst gerade an der Beschriftung vornimmt
  const kasten = (n) => { let x = 0, y = 0; const b = n.offsetWidth, h = n.offsetHeight; for (let e = n; e && e !== leinwand.parentElement; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, b, h }; };
  function bauen() {
    for (const t of tafeln) { szene.remove(t.gruppe); t.gruppe.traverse((o) => o.geometry?.dispose()); } tafeln = []; stand = [];
    const c = leinwand.getBoundingClientRect(), z = zeichen.getBoundingClientRect(), [vx, vy, vb] = zeichen.getAttribute('viewBox').split(' ').map(Number), k0 = z.width / vb, fern = Math.hypot(...auge(...RUHE).map((n, i) => n - ZIEL[i])), u = [z.left - c.left - vx * k0, z.top - c.top - vy * k0];
    stand.push({ o: [0, 0], a: RUHE[0], b: RUHE[1], f: 0, d: ABSTAND, t: tan(k0, fern), sx: 2 * u[0] / B - 1, sy: 1 - 2 * u[1] / H });
    // So viele Blöcke, wie das Fenster vom Einstieg bis zur ersten Arbeit sieht
    kamera(stand[0]); held.kopf.copy(kam.matrixWorldInverse); held.licht.set(...LICHT).normalize().transformDirection(kam.matrixWorldInverse); held.blick.set(0, 0, KUGEL_Z).applyMatrix4(kam.matrixWorldInverse).normalize();
    { const e = [[0, 0], [B, 0], [0, H], [B, H]].map((q) => aufFlaeche(...q, WAND_Z - TIEF)), l = Math.max(FELD[0], Math.floor(Math.min(...e.map((q) => q[0])) / RASTER) - 1), re = Math.min(FELD[1] + 2, Math.ceil(Math.max(...e.map((q) => q[0])) / RASTER) + 1), o = Math.min(FELD[3], Math.ceil(Math.max(...e.map((q) => q[1])) / RASTER)); felder = []; for (let j = o; j >= -13; j--) for (let i = l; i <= re; i++) if (felder.length < VIELE) felder.push([(i + .5) * RASTER, (j + .5) * RASTER]); relief.count = felder.length; }
    const kaesten = arbeiten.map(({ bild }) => kasten(bild)), X0 = (B / 2 - u[0]) / k0, wege = []; let oben = -(H * 1.03 - u[1]) / k0 + Math.max(0, kaesten[0].y - 76) / (arbeiten[0].ort.offsetWidth / (2 * R));
    arbeiten.forEach(({ weit, bild, ort }, i) => {
      const q = kaesten[i], g = kasten(ort), k = g.b / (2 * R), a = .42, b = klein ? -.42 : -.38, d = 1500, s = { a, b, f: klein ? .8 : .74, d, t: tan(k, d), sx: 0, sy: 0 }, m = [q.x + q.b / 2, q.y + q.h / 2];
      s.o = [X0 + (m[0] - B / 2) / k, oben - m[1] / k]; 
      // Die nächste Tafel liegt so nah, dass sie an der Station gerade noch nicht zu sehen ist und unterwegs immer eine im Bild steht. Dazwischen passt die Kugel durch.
      const nach = kaesten[i + 1]; if (nach) oben -= Math.max(H - 16 - nach.y, q.y + q.h - nach.y + g.b * 1.45, q.y + q.h + g.b - 76) / k; // zuletzt: auch ihr Schatten ist dann aus dem Bild
      let w = q.b / k, h = q.h / k; for (let n = 0; n < 3; n++) { kamera(s); const l = aufBild(s.o[0] - w / 2, s.o[1], 0), r = aufBild(s.o[0] + w / 2, s.o[1], 0), o = aufBild(s.o[0], s.o[1] + h / 2, 0), f = aufBild(s.o[0], s.o[1] - h / 2, 0); w *= q.b / (r[0] - l[0]); h *= q.h / (f[1] - o[1]); s.sx += (2 * m[0] - l[0] - r[0]) / B; s.sy -= (2 * m[1] - o[1] - f[1]) / H; }
      kamera(s); stand.push(s); const [bx, by] = aufFlaeche(g.x + g.b / 2, g.y + g.h / 2, LIEGT), gruppe = new Group(), art2 = B < 600 ? 'm' : weit ? 'w' : 'd'; gruppe.position.set(...s.o, 0);
      gruppe.add(koerper([[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]], seite));
      // Film formatfüllend auf der Vorderseite: Breite zählt, unten fällt weg, was nicht passt
      const geo = new PlaneGeometry(w - .8, h - .8), uv = geo.attributes.uv, V = MASSE[weit && art2 === 'm' ? 'wm' : art2], T2 = w / h, bu = Math.min(1, T2 / V), bv = Math.min(1, V / T2); for (let n = 0; n < 4; n++) uv.setXY(n, (1 - bu) / 2 + uv.getX(n) * bu, weit ? (1 - bv) / 2 + uv.getY(n) * bv : 1 - bv + uv.getY(n) * bv);
      const o = schirm(i, art2), f = new Mesh(geo, o.stoff); f.position.z = .8; const sch = new Mesh(new PlaneGeometry(w, h), schatten); sch.position.z = 1; sch.receiveShadow = true; gruppe.add(f, sch); szene.add(gruppe);
      tafeln.push({ gruppe, schirm: o, w, h, oben: q.y, heb: 0, anker: [bx, by], bei: aufBild(bx, by, LIEGT) });
      // Weg: neben der Tafel vorbei an den Platz neben ihrem Namen
      const L = s.o[0] - w / 2, Re = s.o[0] + w / 2, O = s.o[1] + h / 2, U = s.o[1] - h / 2, frei = R + 9, spur = bx > L - R && bx < Re + R ? (bx > s.o[0] ? Re + frei : L - frei) : bx; wege.push([[spur, O + frei], ...(spur === bx ? [] : [[spur, U - frei]]), [bx, by]]);
    });
    // Ein durchgehender Weg mit runden Ecken, nach Länge vermessen; marken sind die Haltepunkte
    const roh = [[0, 0], [0, -100.5 - R * 1.5]], halt = [0]; for (const w of wege) { const letzt = roh.at(-1), y = Math.max(w[0][1], Math.min(letzt[1] - R, w[0][1] + R)); if (Math.abs(letzt[0] - w[0][0]) > 1) roh.push([letzt[0], y], [w[0][0], y]); roh.push(...w.slice(w[0][1] === y ? 1 : 0)); halt.push(roh.length - 1); }
    punkte = [roh[0]]; marken = [0]; laengen = [0]; const lege = (q) => { const l = punkte.at(-1), n = Math.hypot(q[0] - l[0], q[1] - l[1]); if (n < .01) return; punkte.push(q); laengen.push(laengen.at(-1) + n); };
    for (let i = 1; i < roh.length; i++) { const [a, b, e] = [roh[i - 1], roh[i], roh[i + 1]]; if (halt.includes(i) || !e) { lege(b); if (halt.includes(i)) marken.push(laengen.at(-1)); continue; }
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(e[0] - b[0], e[1] - b[1]), r = Math.min(70, l1 / 2, l2 / 2), von = [misch(b[0], a[0], r / (l1 || 1)), misch(b[1], a[1], r / (l1 || 1))], bis = [misch(b[0], e[0], r / (l2 || 1)), misch(b[1], e[1], r / (l2 || 1))]; for (let n = 0; n <= 14; n++) { const t = n / 14, w = 1 - t; lege([w * w * von[0] + 2 * w * t * b[0] + t * t * bis[0], w * w * von[1] + 2 * w * t * b[1] + t * t * bis[1]]); } }
    for (const s of stand) { kamera(s); s.bei = aufBild(...s.o, 0); } // dort steht der Bezugspunkt im Bild
    const weit = Math.max(...stand.map((s) => s.t * s.d * Math.max(1, B / H))) * 1.12 + 30; Object.assign(sonne.shadow.camera, { left: -weit, right: weit, top: weit, bottom: -weit }); sonne.shadow.camera.updateProjectionMatrix(); alt = -1; wach();
  }
  const aufWeg = (l) => { let a = 0, b = laengen.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (laengen[m] <= l) a = m; else b = m; } const t = klemm((l - laengen[a]) / Math.max(.001, laengen[b] - laengen[a])); return [misch(punkte[a][0], punkte[b][0], t), misch(punkte[a][1], punkte[b][1], t)]; };

  /* Die Bühne gibt nach: Die Kugel drückt, die Blöcke sinken reihum nach außen. Rollt sie los, läuft die Welle ein letztes Mal hinaus und hinterlässt eine glatte Fläche, aus der sich die erste Tafel hebt. */
  const GLATT = 1.5;
  function buehne(s, x, y) {
    relief.visible = s < GLATT; wand.visible = !relief.visible; if (!relief.visible) return; G.shadowMap.needsUpdate = true;
    const rollt = weich(klemm((s - .3) / .3)) * weich(klemm((1.25 - s) / .3)), mulde = (r) => 15 * rollt * weich(klemm(1.75 - r));
    felder.forEach(([fx, fy], i) => { const r = abstand(fx, fy), welle = tiefe(fx, fy, uhr) * (1 - weich(klemm((s - .22 - r * .04) / .55))), t = Math.max(welle, mulde(abstand(fx - x, fy - y))) + 12 * zeigerAn * (1 - klemm(s / .4)) * weich(klemm(1.5 - abstand(fx - hand[0], fy - hand[1]))); platz.makeTranslation(fx, fy, WAND_Z - t); relief.setMatrixAt(i, platz); ton.array[i] = 1 - BUEHNE.dunkler * Math.min(1, t / TIEF); });
    relief.instanceMatrix.needsUpdate = ton.needsUpdate = true; ball.position.z -= 11 * druck(uhr) * (1 - klemm(s / .3)) + mulde(.6);
  }

  /* s: 0 Einstieg, ab 2 die Arbeiten. Die Kugel fährt voraus, die Kamera folgt. */
  let alt = -1, gehoben = -1; const HUB = 16; // unter dem Zeiger hebt sich die Tafel ein Stück
  function stellen(t) {
    if (t !== alt) { alt = t; G.shadowMap.needsUpdate = true; } // steht alles, ändert sich nur der Film
    const n = arbeiten.length, s = stelle(klemm(t) * LAENGE(n)); let i, uk, ub, u = 0, gang = 0;
    if (s < 2) { i = 0; ub = bahn((s - .2) / 1.62); uk = bahn((s - .3) / 1.6); gang = Math.sin(Math.PI * weich(klemm((s - .02) / 1.9))) ** 2; } else { i = Math.min(n, Math.floor(s) - 1); u = i < n ? s - i - 1 : 0; ub = bahn((u - .1) / .72); uk = bahn((u - .12) / .76); }
    const a = stand[i], b = stand[Math.min(n, i + 1)], w = Math.sin(Math.PI * uk), nah = 1 - klemm(s / .7), m = (k) => misch(a[k], b[k], uk), zeig = misch(.14, 1, nah);
    // Unterwegs neigt sich der Blick: Die Kugel rollt auf einen zu. Zwischen den Tafeln nur ein wenig.
    const blick = { o: [misch(a.o[0], b.o[0], uk), misch(a.o[1], b.o[1], uk)], a: m('a') - (i ? 0 : .22 * gang), b: m('b') - (i ? .1 * w : .42 * gang), f: m('f'), d: m('d') * (1 - (i ? .04 * w : .2 * gang)), t: m('t'), sx: m('sx'), sy: m('sy') };
    // Der Bezugspunkt wandert auf gerader Linie von Station zu Station, egal wie sich der Blick neigt. Sonst pendeln die Tafeln.
    kamera(blick, mx * zeig * (1 - nah), my * zeig * (1 - nah)); const [ix, iy] = aufBild(...blick.o, 0); blick.sx += 2 * (misch(a.bei[0], b.bei[0], uk) - ix) / B; blick.sy -= 2 * (misch(a.bei[1], b.bei[1], uk) - iy) / H; kamera(blick, mx * zeig, my * zeig);
    const l = misch(marken[i], marken[Math.min(n, i + 1)], ub), [x, y] = aufWeg(l); ball.position.set(x, y, misch(KUGEL_Z, LIEGT, klemm(l / 60))); let gr = 1;
    buehne(s, x, y);
    // N und T geben der Kugel den Weg frei und schließen hinter ihr
    const tor = weich(klemm((s - .05) / .3)) * (1 - weich(klemm((l - 175) / 120))); N.position.x = -33 * tor; T.position.x = 21 * tor;
    // Unterwegs bleibt die Kugel im Bild: Läuft sie an den Rand, schwenkt das Objektiv mit. Solange Text zu sehen ist, ruht es, dort stimmt das gemessene Layout.
    const schwenk = s < 2 ? weich(klemm(s / .3)) * weich(klemm((1.7 - s) / .45)) : i < n ? weich(klemm((u - .14) / .22)) * weich(klemm((.7 - u) / .26)) : 0;
    if (schwenk) { const [qx, qy] = aufBild(...ball.position), r = Math.min(B, H) * .14, rx = (klemm(qx, r, B - r) - qx) * schwenk, ry = (klemm(qy, r + 64, H - r - (klein ? 60 : 30)) - qy) * schwenk; if (rx || ry) { kam.projectionMatrix.elements[8] -= 2 * rx / B; kam.projectionMatrix.elements[9] += 2 * ry / H; kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert(); } }
    // Nach der letzten Arbeit rollt sie zurück an ihren Platz im Kopfzeichen, hinauf, zwischen Kopf und Tafel hinüber und von unten hinein. Wo die Tafel im Weg liegt, rollt sie darüber
    const rueck = s > n + 1 ? misch(weich(klemm((s - n - 1.06) / .8)), bahn((s - n - 1.06) / .8), .35) : 0;
    let luecke = 0; ball.visible = s < n + 1.95;
    if (rueck) { // q: bis unter das Zeichen, h: gerade hinauf an den Platz
      const c = leinwand.getBoundingClientRect(), z = kopf.getBoundingClientRect(), e = z.width / 201, px = z.left - c.left + DATEN.m * e, py = z.top - c.top + DATEN.m * e, unten = z.bottom - c.top + DATEN.r * e + 3, q = klemm(rueck / .8), h = klemm((rueck - .8) / .2), t = tafeln[n - 1];
      const mass = (hoch) => { const [a] = aufFlaeche(px, py, hoch), [b2] = aufFlaeche(px + 1, py, hoch); return b2 - a; }; // Einheiten je Bildpunkt
      let ziel = WAND_Z; for (let k = 0; k < 3; k++) ziel = WAND_Z + DATEN.r * e * mass(ziel);
      gr = Math.exp(Math.log((ziel - WAND_Z) / R) * q ** 1.5); const rr = R * gr, w = 1 - q, c0 = w ** 3, c1 = 3 * w * w * q, c2 = 3 * w * q * q, c3 = q ** 3, [zx, zy] = aufFlaeche(px, misch(unten, py, h), ziel), [, yc] = aufFlaeche(px, Math.max(unten + 4, (76 + t.oben) / 2), ziel), ex = x * (c0 + c1) + zx * (c2 + c3), ey = y * c0 + yc * (c1 + c2) + zy * c3;
      const d = Math.hypot(Math.max(0, Math.abs(ex - t.gruppe.position.x) - t.w / 2), Math.max(0, Math.abs(ey - t.gruppe.position.y) - t.h / 2)), auf = weich(klemm((2 * rr + 8 - d) / (rr + 8))) * weich(klemm((1 - q) / .1)); // an der Tafel hebt sie sich, am Ziel liegt sie auf der Wand
      ball.position.set(ex, ey, misch(WAND_Z + rr, 1 + Math.sqrt(Math.max(0, rr * rr - d * d)), auf));
      luecke = weich(klemm((q - .72) / .26)) * (1 - weich(klemm((s - n - 1.86) / .08)));
    }
    kopf.style.setProperty('--luecke', luecke.toFixed(3)); // N und T machen auch im Kopfzeichen Platz
    heim?.(rueck > .999);
    { // Licht relativ zur Blickrichtung auf die Kugel, im Einstieg unverändert aus dem Raum
      const mit = weich(klemm(s / .6)); v.copy(ball.position).applyMatrix4(kam.matrixWorldInverse).normalize(); dreh.setFromUnitVectors(held.blick, v); v2.set(...LICHT).normalize().transformDirection(kam.matrixWorldInverse);
      licht.kugelLicht.value.copy(held.licht).applyQuaternion(dreh).lerp(v2, 1 - mit).normalize(); licht.kugelSchatten.value = 1 - mit;
      m4.copy(held.kopf).invert().multiply(m5.makeRotationFromQuaternion(dreh.invert())).multiply(kam.matrixWorldInverse); licht.kugelDreh.value.setFromMatrix4(m4); }
    // Schräg gesehen zeichnet jede Kamera Kugeln oval. Sie wird quer dazu so viel schmaler, dass sie im Bild rund steht.
    v.copy(ball.position).applyMatrix4(kam.matrixWorldInverse); const q2 = Math.min(.5, (v.x * v.x + v.y * v.y) / (v.z * v.z)); ball.rotation.z = Math.atan2(v.y, v.x); ball.scale.set(gr * Math.sqrt(1 - q2), gr, gr);
    const mitte = aufFlaeche(B / 2, H / 2, WAND_Z), raster = sonne.shadow.camera.right / 1024; sonne.target.position.set(Math.round(mitte[0] / raster) * raster, Math.round(mitte[1] / raster) * raster, 0); sonne.position.set(...LICHT).add(sonne.target.position); wand.position.x = mitte[0]; wand.position.y = mitte[1];
    block.visible = s < 2; if (tafeln[0]) tafeln[0].gruppe.position.z = (WAND_Z + 1) * (1 - weich(klemm((s - 1.05) / .6))); tafeln.forEach((q, k) => { q.gruppe.position.z = (k ? 0 : q.gruppe.position.z) + q.heb * HUB; }); tafeln.forEach((q, k) => { const e = s - 2 - k, f = Math.abs(e); q.gruppe.visible = f < 1.6; if (f < 1.7) q.schirm.lade(); const [px, py] = aufBild(...q.anker, LIEGT); flaeche?.(k, q.gruppe.visible && s > .35 ? ecken(q) : null); lage?.(k, px - q.bei[0], py - q.bei[1], e < 0 ? klemm((e + .32) / .16) : k === n - 1 ? 1 : klemm(1 - (e - .04) / .1)); }); // weg, bevor die Kugel losrollt; der letzte Text bleibt stehen
  }
  // Anwählbar ist genau, was man von der Vorderseite sieht: ihre vier Ecken im Bild
  const ecken = (q) => { const { x, y, z } = q.gruppe.position, e = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => aufBild(x + a * q.w / 2, y + b * q.h / 2, z + .8)), xs = e.map((n) => n[0]), ys = e.map((n) => n[1]); return Math.max(...xs) > 0 && Math.min(...xs) < B && Math.max(...ys) > 0 && Math.min(...ys) < H ? e : null; };
  const filme = () => { const s = stelle(klemm(p) * LAENGE(arbeiten.length)); wellt = bewegt && sichtbar && !pause && schaerfe > .6 && s < GLATT; tafeln.forEach((q, k) => q.schirm.spiele(bewegt && sichtbar && !pause && Math.abs(s - 2 - k) < .85)); };
  let zuletzt = 0, schaerfe = 1, ruht = false, ruhe = 0; const PR = () => Math.max(1, Math.min(devicePixelRatio || 1, 2) * (ruht && schaerfe > .6 ? 1 : schaerfe));
  const ruhen = (an) => { clearTimeout(ruhe); ruhe = 0; if (an === ruht) return; const a = PR(); ruht = an; if (PR() !== a) { G.setPixelRatio(PR()); G.setSize(B, H, false); wach(); } }; // im Stand volle Schärfe
  let t0 = 0, zeigt = false; // eine ruhige Drehung zu Beginn, danach bewegt nur noch der Zeiger
  function bild(jetzt) {
    if (!sichtbar) { laeuft = false; zuletzt = 0; return; }
    if (wellt && ruht && (klein || ms > 9) && jetzt - zuletzt < 28) return requestAnimationFrame(bild); // für die ruhige Welle reichen dort 30 Bilder je Sekunde
    const dt = zuletzt ? Math.min(100, jetzt - zuletzt) : 16; zuletzt = jetzt; let wippt = false; if (wellt) uhr += dt / 1000; zeigerAn += ((hand.an ? 1 : 0) - zeigerAn) * (1 - Math.exp(-dt / 400));
    p += (ziel - p) * (1 - Math.exp(-dt / 80)); if (!zeigt && t0) { const a = (jetzt - t0) / 4600; wippt = a < 1; const h = wippt ? Math.sin(Math.PI * a) ** 2 : 0; zx = -.3 * h; zy = .1 * h; }
    const z = 1 - Math.exp(-dt / 320); mx += (zx - mx) * z; my += (zy - my) * z; if (Math.abs(ziel - p) > 4e-4) ruhen(false); else if (!ruht && !ruhe) ruhe = setTimeout(() => ruhen(true), 160);
    if (hand.an) { const [hx, hy] = aufFlaeche(hand.px * B, hand.py * H, WAND_Z), g = 1 - Math.exp(-dt / 260); hand[0] += (hx - hand[0]) * g; hand[1] += (hy - hand[1]) * g; }
    let hebt = false; tafeln.forEach((q, k) => { const z2 = k === gehoben ? 1 : 0, d = z2 - q.heb; if (!d) return; q.heb = Math.abs(d) < .004 ? z2 : q.heb + d * (1 - Math.exp(-dt / 90)); hebt = true; G.shadowMap.needsUpdate = true; });
    stellen(p); filme(); G.render(szene, kam);
    if (!wellt && !wippt && !hebt && Math.abs(ziel - p) < 1e-4 && Math.abs(zx - mx) + Math.abs(zy - my) < 1e-3) { laeuft = false; zuletzt = 0; p = ziel; return; } requestAnimationFrame(bild);
  }
  const wach = () => { if (!laeuft) { laeuft = true; requestAnimationFrame(bild); } };
  function mass() { const r = leinwand.getBoundingClientRect(); if (!r.width || (r.width === B && r.height === H)) return; B = r.width; H = r.height; klein = B / H < .85; G.setPixelRatio(PR()); G.setSize(B, H, false); bauen(); }
  // Shader nebenläufig übersetzen, bevor das erste Bild gezeichnet wird
  { const f = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: alsTextur(document.createElement('video')), toneMapped: false })); f.position.z = -900; szene.add(f); setTimeout(() => szene.remove(f), 4000); }
  let ms = 0; sichtbar = false; mass(); await luft(); stellen(0); await Promise.race([G.compileAsync(szene, kam), new Promise((r) => setTimeout(r, 3000))]); G.render(szene, kam); await luft();
  // Einmal messen: Auf schwachen Geräten sinkt die Auflösung, nicht die Bildrate
  const dauer = async (n, ohne = false) => { const g = G.getContext(), a = performance.now(); for (let i = 0; i < n; i++) { G.shadowMap.needsUpdate = relief.visible || ohne; G.render(szene, kam); } const f = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); while (g.getSyncParameter(f, g.SYNC_STATUS) !== g.SIGNALED && performance.now() - a < 1500) await new Promise((r) => setTimeout(r, 4)); g.deleteSync(f); return (performance.now() - a) / n; };
  await dauer(1); ms = await dauer(3); if (ms > 22) { schaerfe = ms > 38 ? .55 : .75; G.setPixelRatio(PR()); G.setSize(B, H, false); G.render(szene, kam); }
  sichtbar = true; new ResizeObserver(mass).observe(leinwand); wach();
  return {
    stelle: (t) => stelle(klemm(t) * LAENGE(arbeiten.length)), anteil: (s) => (s < 2 ? s * ERST / 2 : s - 2 + ERST) / LAENGE(arbeiten.length), ms: () => ms, wieder() { bauen(); }, neu() { bauen(); }, fahre(t) { ziel = t; if (!sichtbar && p !== t) { p = t; stellen(p); } else wach(); }, sofort(t) { ziel = p = t; wach(); }, heb(i) { if (i !== gehoben) { gehoben = i; wach(); } }, anfangen() { t0 = performance.now(); wach(); },
    async messen(n = 8, ohne = false) { if (ohne) { relief.visible = false; wand.visible = true; } const d = await dauer(n, ohne); if (ohne) { relief.visible = true; wand.visible = false; wach(); } return d; } /* ohne: zum Vergleich ohne Bühne, nur im Einstieg */, zeiger(x, y) { zeigt = true; hand.an = x !== null; if (hand.an) { hand.px = x; hand.py = y; } zx = x === null ? 0 : (x - .5) * 1.25 - RUHE[0]; zy = y === null ? 0 : -(y - .5) * .9 - RUHE[1]; wach(); },
    zeige(an) { sichtbar = an; if (!an && p !== ziel) { p = ziel; stellen(p); } filme(); if (an) wach(); } /* außer Sicht zu Ende führen, sonst bleibt das Kopfzeichen halb offen */, bewege(an) { bewegt = an; filme(); wach(); }, pause(ja) { if (ja !== pause) { pause = ja; filme(); wach(); } },
  };
}
