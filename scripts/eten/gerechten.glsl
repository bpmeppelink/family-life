// Modellen van al het eten. "//= naam k=kanteling b=breedte h=hoogte" begint een nieuw model.
// Materialen 1 tot 40 zijn gedeeld; een model kan er eigen kleuren bij doen.
void map(vec3 p); vec3 verf(float id, vec3 p, vec3 n);
vec3 gem(float id, vec3 p, vec3 n) {
  if (id < 1.5) { GL = .5; RW = 40.; float r = length(p.xz); return mix(V(.93, .93, .95), V(.30, .44, .72), smoothstep(.02, .0, abs(r - .93) - .012) * step(.3, n.y)); } // wit bord met blauw randje
  if (id < 2.5) { GL = .8; RW = 50.; DS = .3; return mix(V(.86, .13, .07), V(.95, .30, .10), smoothstep(.3, .8, fb(p * 3.))); } // tomaat
  if (id < 3.5) { GL = .3; DS = .5; return mix(V(.22, .52, .12), V(.52, .76, .22), fb(p * 7.)); } // blad
  if (id < 4.5) { GL = .4; DS = .4; return mix(V(.93, .43, .07), V(1., .60, .16), fb(p * 8.)); } // wortel
  if (id < 5.5) { GL = .12; DS = .2; float f = fb(p * 6.); return mix(V(.74, .42, .14), V(.95, .73, .38), f); } // korst
  if (id < 6.5) { GL = .5; RW = 30.; DS = .5; return V(.98, .97, .93); } // eiwit
  if (id < 7.5) { GL = 1.1; RW = 60.; DS = .5; return V(1., .66, .06); } // dooier
  if (id < 8.5) { GL = .15; float r = fb(V(p.x * 3., p.y * 22., p.z * 22.)); return mix(V(.50, .28, .12), V(.78, .50, .25), r); } // hout
  if (id < 9.5) { GL = 1.; RW = 30.; return V(.62, .65, .70); } // staal
  if (id < 10.5) { GL = .6; RW = 18.; return V(.13, .14, .17); } // gietijzer
  if (id < 11.5) { GL = .5; DS = .4; return V(.97, .93, .80); } // room, ui
  if (id < 12.5) { GL = .3; DS = .4; return V(.16, .40, .10); } // donker groen
  if (id < 13.5) { GL = .5; RW = 30.; float r = length(p.xz); return mix(V(.24, .40, .74), V(.90, .93, 1.), smoothstep(.012, .0, abs(p.y + .13) - .035)); } // blauwe kom
  if (id < 14.5) { GL = .7; RW = 30.; DS = .2; return mix(V(.42, .19, .08), V(.62, .32, .14), fb(p * 9.)); } // gebraden vlees
  return V(1., 0., 1.);
}
// ---- losse onderdelen
void bord(vec3 p) { O(schaal(p, 1.04, .13, .02), 1.); }
void soepkom(vec3 p) { vec3 q = p - V(0., .42, 0.); q.y *= 1.25; O(kom(q, .92, .045), 13.); O(cil(p + V(0., .40, 0.), .42, .08, .03), 13.); }
float spiegelei(vec3 p, float s) { float a = atan(p.z, p.x), r = length(p.xz) - s * (.86 + .10 * sin(a * 3. + 1.) + .06 * sin(a * 7.)); float d = max(r, abs(p.y - .025 - .02 * smoothstep(.0, -.2, r)) - .03); return smax(r, abs(p.y - .03) - .03, .05) * .7; }
void dooier(vec3 p, float s) { O(ei(p - V(0., .06, 0.), V(s, s * .72, s)), 7.); }
void tomaatje(vec3 p, float r) { O(ei(p, V(r, r * .86, r)), 2.); }
float vlak(vec3 p, float y, float r) { return cil(p - V(0., y - .06, 0.), r, .06, .01); } // gevulde bodem tot hoogte y
float schijf(vec3 p, float r, float h) { return cil(p, r, h, min(h, .02)); }
float kruid(vec3 p, float s) { float d = bol(p, s * .10); for (int i = 0; i < 3; i++) { vec3 q = p; q.xz *= rot(float(i) * 2.0944 + .5); q.x -= s * .62; q.xy *= rot(.18); d = min(d, blad(q, s * .60, s * .36, s * .16)); } return d; }
vec3 kleurTomaatschijf(vec3 p, vec3 n, vec2 c, float r) { vec2 q = p.xz - c; float l = length(q) / r, a = atan(q.y, q.x); GL = .7; RW = 40.; DS = .4; float hok = smoothstep(.25, .35, l) * smoothstep(.85, .75, l) * smoothstep(.35, .55, abs(sin(a * 2.5))); return mix(V(.92, .22, .12), mix(V(.98, .52, .22), V(1., .80, .42), step(.7, h3(floor(p * 26.)))), hok * step(.5, n.y)); }

void soepje(vec3 p) { soepkom(p); float golf = .004 * sin(length(p.xz) * 22.); O(max(max(p.y - .30 - golf, length(p.xz) - .87), .2 - p.y) * .8, 50.); }
vec3 soepverf(vec3 p, vec3 n, vec3 a, vec3 b, float room) { GL = .8; RW = 60.; DS = .4; float r = length(p.xz), t = atan(p.z, p.x); vec3 k = mix(a, b, smoothstep(.25, .75, fb(p * 5. + 2.))); k *= mix(1., .82, smoothstep(.70, .87, r)); float sp = smoothstep(.045, .02, abs(r - .10 - .075 * mod(t + 3.14159, 6.28318)) ) * step(r, .56) * step(.09, r); return mix(k, V(1., .97, .88), sp * room); }
void taart(vec3 p) { O(cil(p + V(0., .06, 0.), .98, .015, .012), 9.); float a = atan(p.z, p.x), r = length(p.xz); float wand = .86 + .03 * cos(a * 26.) + p.y * .18; O(max(cil(p - V(0., .11, 0.), 1.05, .15, .02), r - wand) * .7, 5.); vec3 q = p - V(0., .27, 0.); q.y += .02 * cos(a * 26.); O((length(vec2(r - .86, q.y)) - .07) * .8, 5.); }
vec3 korstverf(vec3 p, vec3 n) { GL = .2; float f = fb(p * 8.); return mix(V(.72, .40, .13), V(.96, .72, .34), clamp(f + .35 * n.y - .15, 0., 1.)); }
// wietblad: zeven smalle, gezaagde blaadjes
float wietblad(vec3 p, float s) { float d = 9.; for (int i = -3; i <= 3; i++) { float f = float(i), l = s * (1. - .20 * abs(f)); vec3 q = p; q.xz *= rot(f * .62); q.x -= l * .55; float z = .02 * s * abs(fract(q.x * 12. / s) - .5); d = min(d, blad(q, l * .55, s * .13 + z, .02)); } return min(d, cap(p, V(0.), V(-s * .35, .0, 0.), .02 * s + .006, .012)); }
vec3 wietkleur(vec3 p, vec3 n) { GL = .35; DS = .4; return mix(V(.10, .38, .12), V(.40, .74, .24), clamp(n.y * .6 + fb(p * 9.) * .5 - .1, 0., 1.)); }
float korrel(vec3 p, float s) { p.xy *= rot(.6); p.yz *= rot(.8); vec3 c = floor(p / s), q = (fract(p / s) - .5) * s; float a = h3(c) * 6.28; q.xz *= rot(a); q.xy *= rot(a * 2.); return ei(q, V(s * .56, s * .27, s * .27)); }
float rijst(vec3 p, float s) { return min(korrel(p, s), korrel(p.zxy * 1.07 + 3.3, s) / 1.07); }
float aardbeitje(vec3 p, float r) { p.y /= 1.15; float k = 1. - .35 * smoothstep(-.2 * r, r * 1.1, p.y); vec3 q = V(p.x / k, p.y, p.z / k); return (length(q) - r) * .6; } // punt omhoog
vec3 aardbeikleur(vec3 p, vec3 c, float r) { vec3 q = p - c; float a = atan(q.z, q.x), y = q.y / r; GL = .9; RW = 40.; DS = .3; vec2 g = vec2(a * 1.6 + mod(floor(y * 4.), 2.) * .5, y * 4.); g = fract(g) - .5; return mix(V(.88, .10, .10), V(1., .84, .42), smoothstep(.20, .12, length(g * vec2(1., .7)))); }

float krop(vec3 p, float n, out float id) { float d = 9.; id = 0.; for (int i = 0; i < 17; i++) { float f = float(i), laag = f < 7. ? 0. : f < 13. ? 1. : 2., a = f * (laag < .5 ? .8976 : laag < 1.5 ? 1.0472 : 1.5708) + laag * .5; vec3 k = p; k.xz *= rot(a); k -= V(.60 - .17 * laag, .08 + .20 * laag, 0.); k.xy *= rot(-.30 - .36 * laag); float rn = smoothstep(.10, .36, length(k.xz)); k.y -= .055 * rn * sin(atan(k.z, k.x) * 9. + f * 2.); float l = .46 - .05 * laag, w = .46 - .07 * laag; vec3 q = k; q.y -= .16 * (q.x * q.x + q.z * q.z) / .2; float e = length(q.xz / vec2(l, w)) - 1. - .05 * sin(atan(q.z, q.x) * 13. + f); float b = smax(e * w, abs(q.y) - .02, .02) * .5; if (b < d) { d = b; id = f; } } return d; }

// ---- pizza. S = soort: 1 ei, 2 margherita, 3 kip, 4 mais, 5 pompoen, 6 winter, 7 peer, 8 wiet, 9 spinazie, 10 zomer, 11 bloemkool, 12 doperwt. g = hoe gaar (0 tot 1)
float pizzabodem(vec3 p, float rand) { float a = atan(p.z, p.x), r = 1. + .02 * sin(a * 5.) + .015 * sin(a * 11. + 2.); return smin(cil(p - V(0., .03, 0.), r * .95, .04, .03), ring(p - V(0., .075, 0.), r * .93, rand + .025 * ns(V(a * 4., 1., 2.))), .06); }
vec3 plakplek(float i) { vec3 c = krans(i + 1.6, 8.4, .74); return length(c) < .3 ? c * 1.6 : c; }
float maiskorrels(vec3 p) { float ver = max(p.y - .2, length(p.xz) - .82); if (ver > .06) return ver; p.xz *= rot(.55); vec2 c = floor(p.xz / .125); float h = h3(V(c, 3.)); vec2 m = (c + .5) * .125; if (h < .40 || length(m) > .76) return .05; vec3 q = V(p.x - m.x - .03 * (h - .6), p.y - .125, p.z - m.y - .03 * sin(h * 40.)); q.xz *= rot(h * 20.); return min(ei(q, V(.064, .052, .050)), .05); }
float peerschijf(vec3 p) { float x = clamp(p.x, -.16, .16), w = mix(.115, .055, smoothstep(-.08, .14, x)); return max(length(V(max(abs(p.x) - .16, 0.), 0., p.z)) - w, abs(p.y) - .022) * .7; } // dik aan de buitenkant
float erwtjes(vec3 p) { float ver = max(p.y - .24, length(p.xz) - .82); if (ver > .06) return ver; p.xz *= rot(.3); vec2 c = floor(p.xz / .15); float h = h3(V(c, 7.)); vec2 m = (c + .5) * .15; if (h < .42 || length(m) > .76) return .05; return min(bol(V(p.x - m.x - .04 * (h - .7), p.y - .14, p.z - m.y - .035 * sin(h * 40.)), .068), .05); }
vec3 zomerplek(float i) { return krans(i + .8, 9.6, .76); }
float roosje(vec3 p, float f) { float d = cap(p, V(0., -.06, 0.), V(0., .03, 0.), .06, .05); for (int j = 0; j < 7; j++) { float a = float(j) * 1.047 + f; vec3 c = j == 6 ? V(0., .11, 0.) : V(cos(a) * .09, .05, sin(a) * .09); d = smin(d, bol(p - c, .078), .025); } return d + .02 * (ns(p * 34. + f) - .5); }
void beleg(vec3 p, int S, float g) {
  if (S == 9) { for (int i = 0; i < 13; i++) { float f = float(i); vec3 q = p - krans(f + 1.9, 15., .80) - V(0., .13, 0.); q.xz *= rot(f * 2.3); q.xy *= rot(.18 * sin(f * 3.)); q.y -= .035 * sin(q.x * 24. + f) * smoothstep(.01, .1, abs(q.z)); O(blad(q, .235, .135, .05) * .7, 140.); }
    for (int i = 0; i < 6; i++) { float a = float(i) * 1.047 + .2; O(ei(p - V(cos(a) * .58, .17, sin(a) * .58), V(.075, .055, .065)) * .8, 71.); } vec3 e = p - V(.02, .13, .02); O(spiegelei(e, .34), 6.); dooier(e - V(0., .015, 0.), .145); }
  if (S == 10) { for (int i = 0; i < 9; i++) { float f = float(i); vec3 q = p - zomerplek(f) - V(0., .125, 0.); q.xy *= rot(.10 * sin(f * 3.)); O(schijf(q, .165, .03), 150. + f); }
    for (int i = 0; i < 9; i++) { float f = float(i); vec3 q = p - krans(f + .2, 9.4, .72) - V(.07, .17, -.09); q.xz *= rot(f * 2.4); q.xy *= rot(.12 * sin(f * 4.)); q.z += .10; float l = length(q.xz); O(max(max(abs(l - .15) - .034, abs(q.y) - .034), -q.z + .02) * .7, 141.); }
    for (int i = 0; i < 6; i++) { float a = float(i) * 1.047 + .5; vec3 q = p - V(cos(a) * .36, .20, sin(a) * .36); q.xz *= rot(a * 2.1); O(blad(q, .12, .065, .035), 12.); } }
  if (S == 11) { for (int i = 0; i < 11; i++) { float f = float(i); vec3 q = p - krans(f + .6, 11.6, .74) - V(0., .215, 0.); q.xy *= rot(.35 * sin(f * 3.)); q.zy *= rot(.3 * cos(f * 2.)); O(roosje(q, f) * .75, 142.); }
    for (int i = 0; i < 9; i++) { float f = float(i); vec3 q = p - krans(f + .4, 9.6, .78) - V(.13, .15, .11); q.xy *= rot(.2 * sin(f * 5.)); q.zy *= rot(.2 * cos(f * 4.)); float l = length(q.xz); O(max(min(abs(l - .098) - .022, abs(l - .045) - .016), abs(q.y) - .035) * .7, 143.); } }
  if (S == 12) { O(erwtjes(p) * .6, 144.); for (int i = 0; i < 8; i++) { float f = float(i); vec3 q = p - krans(f + .5, 8.6, .70) - V(.02, .115, .02); q.xz *= rot(f * 1.7); O(ei(q, V(.12, .06, .10)) * .8, 71.); }
    for (int i = 0; i < 6; i++) { float a = float(i) * 1.047 + .3; vec3 q = p - V(cos(a) * .42, .21, sin(a) * .42); q.xz *= rot(a * 1.9); O(blad(q, .15, .085, .04), 12.); } }
  if (S == 1) { for (int i = 0; i < 7; i++) { vec3 q = p - plakplek(float(i)) - V(0., .115, 0.); if (g > 1.) q.xy *= rot(.12 * sin(float(i) * 3.)); O(schijf(q, .175, .028), 60. + float(i)); }
    vec3 e = p - V(.02, .10, .03); O(spiegelei(e, .34), 6.); dooier(e - V(0., .015, 0.), .145); }
  if (S == 1) for (int i = 0; i < 6; i++) { float a = float(i) * 1.047 + .6; vec3 q = p - V(cos(a) * .50, .16, sin(a) * .50); q.xz *= rot(a * 2.3); O(blad(q, .15, .085, .035), 12.); }
  if (S == 2) { for (int i = 0; i < 9; i++) { float f = float(i); vec3 q = p - krans(f + .9, 10.4, .76) - V(0., .10, 0.); q.xz *= rot(f * 1.7); q.x += .03 * sin(q.z * 20. + f); O(ei(q, V(.165, .055, .135)) * .8, 71.); }
    for (int i = 0; i < 5; i++) { float a = float(i) * 1.2566 + .2; vec3 q = p - V(cos(a) * .17, .19, sin(a) * .17); q.xz *= rot(a); O(blad(q, .21, .125, .05), 12.); } }
  if (S == 3) { for (int i = 0; i < 12; i++) { float f = float(i); vec3 q = p - krans(f + .5, 12.5, .76) - V(0., .15, 0.); q.xz *= rot(f * 2.1); q.xy *= rot(.25 * sin(f * 5.)); O((doos(q, V(.135, .062, .09), .05) + .035 * (ns(p * 13.) - .5)) * .7, 70.); }
    for (int i = 0; i < 8; i++) { float f = float(i); vec3 q = p - krans(f + 1.1, 9.3, .74) - V(.06, .165, .04); q.xy *= rot(.35 * sin(f * 4.)); q.x *= 1.25; O(max(abs(length(q.xz) - .135) - .018, abs(q.y) - .024) * .7, 73.); } }
  if (S == 4) { O(maiskorrels(p) * .6, 74.); for (int i = 0; i < 5; i++) { float a = float(i) * 1.2566 + .3; O(schijf(p - V(cos(a) * .52, .15, sin(a) * .52), .165, .028), 60. + float(i)); }
    for (int i = 0; i < 7; i++) { float f = float(i); vec3 q = p - krans(f + .3, 7.6, .66) - V(.03, .185, .10); q.xz *= rot(f * 2.6); O(blad(q, .11, .055, .03), 12.); } }
  if (S == 5) { for (int i = 0; i < 8; i++) { float a = float(i) * .7854 + .2, k = mod(float(i), 2.); vec3 q = p - V(cos(a) * (.60 - .26 * k), .135, sin(a) * (.60 - .26 * k)); q.xz *= rot(a + .9 + k); q.x += .15; float l = length(q.xz), t = atan(q.z, q.x); O(max(max(abs(l - .19) - .062, abs(q.y) - .045), abs(t) * .19 - .24) * .7, 75.); }
    for (int i = 0; i < 9; i++) { float f = float(i); O(ei(p - krans(f + .1, 9.4, .76) - V(.09, .13, -.07), V(.065, .05, .055)) * .8, 71.); } for (int i = 0; i < 6; i++) { float a = float(i) * 1.047 + .75; vec3 q = p - V(cos(a) * .46, .20, sin(a) * .46); q.xz *= rot(a * 1.7); O(blad(q, .15, .06, .03), 12.); } }
  if (S == 6) { for (int i = 0; i < 9; i++) { float f = float(i); vec3 q = p - krans(f + .7, 10., .74) - V(0., .12, 0.); q.xz *= rot(f * 1.9); float a = atan(q.z, q.x), r = length(q.xz); q.y -= .045 * sin(a * 9. + f) * smoothstep(.03, .17, r); O(max(r - .19 - .03 * sin(a * 13.), abs(q.y - .02) - .018) * .45, 76.); }
    for (int i = 0; i < 6; i++) { float a = float(i) * 1.2566 + .9; vec3 c = i == 5 ? V(0.) : V(cos(a) * .50, 0., sin(a) * .50); vec3 q = p - c - V(0., .17, 0.); O(max(ei(q, V(.135, .085, .125)), q.y - .035) * .8, 80. + float(i)); } }
  if (S == 7) { for (int i = 0; i < 9; i++) { float a = float(i) * .6981; vec3 q = p; q.xz *= rot(a); q -= V(.50, .135, 0.); q.x = -q.x; q.yz *= rot(.14); O(peerschijf(q), 78.); }
    for (int i = 0; i < 9; i++) { float a = float(i) * .6981 + .349; vec3 q = p - V(cos(a) * .66, .14, sin(a) * .66); O(ei(q, V(.062, .05, .055)) * .8, 77.); }
    for (int i = 0; i < 6; i++) { float f = float(i); vec3 q = p - krans(f, 6., .24) - V(0., .15, 0.); q.xz *= rot(f * 2.); O((ei(q, V(.085, .055, .065)) + .018 * sin(q.x * 70.) * sin(q.z * 60.)) * .6, 79.); } }
  if (S == 8) { for (int i = 0; i < 6; i++) { float a = float(i) * 1.047 + .5; O(schijf(p - V(cos(a) * .60, .115, sin(a) * .60), .15, .028), 60. + float(i)); }
    for (int i = 0; i < 3; i++) { float a = float(i) * 2.0944 + 1.57; vec3 q = p - V(cos(a) * .20, .185, sin(a) * .20); q.xz *= rot(a); O(wietblad(q, .44), 72.); } }
}
vec3 pizzakorst(vec3 p, vec3 n) { float f = fb(p * 7.), v = smoothstep(.60, .74, ns(p * 9. + 4.)); GL = .15; DS = .15; return mix(mix(V(.80, .48, .17), V(.97, .76, .42), f + .25 * n.y - .1), V(.30, .14, .06), v * .8 * smoothstep(.0, .5, n.y)); }
vec3 pizzakaas(vec3 p, int S) { float f = fb(p * 5. + 3.), s = S == 2 ? smoothstep(.62, .50, f) : smoothstep(.47, .37, f); GL = .55; RW = 26.; DS = .35; bool wit = (S > 4 && S < 8) || S == 9 || S > 10; vec3 k = mix(wit ? V(.98, .86, .54) : V(.99, .84, .42), V(.93, .60, .18), smoothstep(.62, .8, ns(p * 11.)) * (wit ? .8 : 1.));
  vec3 saus = S == 3 ? V(.46, .13, .06) : wit ? V(.93, .72, .36) : V(.80, .17, .06); return mix(k, saus, max(s, smoothstep(.80, .86, length(p.xz)))); }
vec3 belegverf(float id, vec3 p, vec3 n, int S, float g) { float gg = min(g, 1.);
  if (id > 59.5 && id < 67.5) { float i = id - 60., a; if (S == 1) return kleurTomaatschijf(p, n, plakplek(i).xz, .175); a = S == 4 ? i * 1.2566 + .3 : i * 1.047 + .5; float r = S == 4 ? .52 : .60; return kleurTomaatschijf(p, n, vec2(cos(a), sin(a)) * r, S == 4 ? .165 : .15); }
  if (id == 70.) { GL = .4; DS = .3; return mix(V(.70, .36, .12), V(.96, .74, .42), smoothstep(.25, .7, fb(p * 10.))) * mix(V(1.), V(.62, .42, .30), smoothstep(.58, .7, ns(p * 8. + 5.))); } // gegrilde kip
  if (id == 71.) { GL = .6; RW = 30.; DS = .5; return mix(V(1., .98, .92), V(.93, .70, .34), smoothstep(.62, .78, ns(p * 13. + 2.)) * g); }
  if (id == 72.) return wietkleur(p, n);
  if (id == 73.) { GL = .6; DS = .5; return mix(V(.62, .16, .42), V(.96, .80, .90), smoothstep(.2, .9, n.y) * .55); }
  if (id == 74.) { GL = .8; RW = 34.; DS = .4; return mix(V(1., .62, .02), V(1., .80, .10), ns(p * 14.)); }
  if (id == 75.) { GL = .4; DS = .3; return n.y > .5 ? mix(V(.96, .50, .08), V(1., .68, .20), fb(p * 12.)) * mix(1., .82, smoothstep(.55, .75, ns(p * 9.)) * g) : V(.72, .30, .05); }
  if (id == 76.) { GL = .3; DS = .3; return mix(V(.10, .32, .14), V(.36, .60, .26), clamp(n.y * .5 + fb(p * 12.) * .7 - .2, 0., 1.)); }
  if (id == 77.) { GL = .4; DS = .4; return mix(V(.97, .97, .92), V(.30, .44, .66), smoothstep(.50, .62, ns(p * 26.))); }
  if (id == 78.) { GL = .6; RW = 30.; DS = .4; return n.y < .8 ? V(.46, .58, .10) : mix(V(.94, .88, .50), V(.90, .64, .24), smoothstep(.45, .75, fb(p * 9.)) * g); }
  if (id == 79.) { GL = .3; return mix(V(.42, .22, .09), V(.76, .50, .25), fb(p * 16.)); }
  if (id > 79.5 && id < 85.5) { float i = id - 80., a = i * 1.2566 + .9; vec2 c = i > 4.5 ? vec2(0.) : vec2(cos(a), sin(a)) * .50; float l = length(p.xz - c); GL = .4; DS = .4; return n.y > .7 ? mix(mix(V(.94, .97, .66), V(.56, .78, .28), smoothstep(.03, .11, l)), V(.30, .56, .16), smoothstep(.1, .7, sin(l * 130.)) * .7) : V(.32, .58, .18); }
  if (id == 140.) { GL = .5; DS = .35; return mix(V(.08, .28, .10), V(.30, .58, .20), clamp(n.y * .5 + fb(p * 11.) * .8 - .3, 0., 1.)); }
  if (id == 141.) { GL = 1.; RW = 36.; DS = .3; return mix(V(.80, .07, .05), V(.97, .28, .12), fb(p * 7.)) * mix(1., .75, smoothstep(.6, .8, ns(p * 13.)) * gg); }
  if (id == 142.) { GL = .2; DS = .5; vec3 k = mix(V(.86, .78, .56), V(1., .97, .86), clamp(ns(p * 24.) * .7 + .35, 0., 1.)); return mix(k, V(.80, .48, .16), smoothstep(.38, .66, ns(p * 11. + 2.)) * smoothstep(.17, .27, p.y) * gg * .85); }
  if (id == 143.) { GL = .5; DS = .4; return mix(V(.66, .86, .38), V(.28, .58, .20), smoothstep(.35, .65, ns(p * 5. + 1.))); }
  if (id == 144.) { GL = .9; RW = 34.; DS = .35; return mix(V(.34, .66, .10), V(.60, .88, .24), clamp(ns(p * 9.) * .7 + .3 * n.y, 0., 1.)); }
  if (id > 149.5 && id < 159.5) { float l = length(p.xz - zomerplek(id - 150.).xz) / .165; GL = .6; DS = .4; vec3 k = mix(V(.80, .88, .48), V(.96, .97, .74), smoothstep(.25, .6, l)); k = mix(k, V(.90, .82, .46), step(.72, ns(p * 30.)) * step(l, .5)); k = mix(k, V(.66, .42, .14), smoothstep(.5, .75, ns(p * 8. + 3.)) * gg * .6); return mix(k, V(.12, .36, .12), smoothstep(.84, .92, l)); }
  if (id == 12.) { GL = .4; DS = .4; return mix(V(.14, .44, .10), V(.38, .68, .18), n.y * .8); }
  if (id == 6. && g < 1.) { GL = .6; DS = .5; return mix(V(.84, .82, .68), V(.99, .97, .92), g); }
  return gem(id, p, n);
}

// ---- uit de oven: ovale schaal. S = 1 ratatouille, 2 bloemkool, 3 spruitjes. g = hoe gaar (0 tot 1). Eigen materialen vanaf 200
float ovaal(vec3 p, float r) { return (length(p.xz / vec2(1.16, .84)) - r) * .84; }
vec3 rat(vec3 p, int i, out float id) { float f = float(i), rij = floor(f / 13.), k = f - rij * 13.; id = mod(k + rij, 3.); vec3 c = V(-.90 + .152 * k + .04 * rij, .31, (rij - 1.) * .39); float buiten = length(c.xz / vec2(1.16, .84)); p -= c; if (buiten > .77) p.y += 90.; p.xz *= rot(.10 * sin(f * 7.)); p.xy *= rot(-.72); return p; }
void schotel(vec3 p, int S, float g) {
  float y = p.y; O(max(max(ovaal(p, .90 + .10 * y), abs(y - .19) - .20), -max(ovaal(p, .83 + .10 * y), .05 - y)) * .8, 200.); vec3 q = p; q.y -= .37; { float l = length(q.xz / vec2(1.16, .84)); O(length(vec2((l - .905) * .84, q.y)) * .8 - .042, 201.); } q = p; q.x = abs(q.x); O(doos(q - V(1.10, .31, 0.), V(.13, .035, .24), .03), 201.);
  if (S == 1) { O(max(ovaal(p, .86), abs(y - .16) - .10) * .8, 202.); for (int i = 0; i < 39; i++) { float t; vec3 k = rat(p, i, t); O((t > 1.5 ? max(schijf(k, .205, .026), -(length(k.xz) - .10)) : schijf(k, .205, .026)) * .85, 210. + float(i)); } }
  if (S == 2) { float d = max(ovaal(p, .88), abs(y - .16 - .02 * fb(p * 6.)) - .15) * .8; for (int i = 0; i < 15; i++) { float f = float(i); vec3 c = krans(f + .4, 15.4, .72); vec3 k = p - V(c.x * 1.16, .31, c.z * .84); k.xz *= rot(f); k.xy *= rot(.3 * sin(f * 3.)); d = smin(d, roosje(k / 1.45, f) * 1.45 * .75, .035); } O(d, 203.); }
  if (S == 3) { O(max(ovaal(p, .88), abs(y - .16 - .03 * fb(p * 6.)) - .15) * .8, 204.); for (int i = 0; i < 17; i++) { float f = float(i); vec3 c = krans(f + .5, 17.5, .76); vec3 k = p - V(c.x * 1.16, .33, c.z * .84); k.xy *= rot(.3 * sin(f * 5.)); k.zy *= rot(.25 * cos(f * 4.)); O(max(ei(k, V(.155, .13, .135)), k.y - .045) * .8, 250. + f); }
    for (int i = 0; i < 10; i++) { float f = float(i); vec3 c = krans(f + .2, 10., .78); vec3 k = p - V(c.x * 1.16 + .09, .37, c.z * .84 + .07); k.xy *= rot(.5 * sin(f * 5.)); k.zy *= rot(.5 * cos(f * 3.)); O(max(abs(length(k.xz) - .075) - .02, abs(k.y) - .03) * .7, 205.); } }
}
vec3 schotelverf(float id, vec3 p, vec3 n, int S, float g) {
  if (id == 200.) { GL = 1.; RW = 36.; vec3 k = S == 1 ? V(.93, .90, .82) : S == 2 ? V(.20, .42, .66) : V(.78, .22, .14); return k; } if (id == 201.) { GL = 1.; RW = 36.; return S == 1 ? V(.24, .44, .72) : S == 2 ? V(.34, .58, .80) : V(.92, .40, .26); }
  if (id == 202.) { GL = .9; return mix(V(.70, .12, .05), V(.90, .30, .10), fb(p * 7.)); }
  if (id == 203.) { GL = .45; DS = .45; float f = fb(p * 6.); vec3 k = mix(mix(V(.98, .93, .74), V(1., .98, .90), f), mix(V(.98, .82, .40), V(1., .95, .74), smoothstep(.3, .55, p.y + .25 * (f - .5))), g); return mix(k, V(.72, .38, .10), smoothstep(.52, .72, ns(p * 9. + 2.) + .25 * (p.y - .38)) * g * .85); }
  if (id == 204.) { GL = .5; DS = .4; float f = fb(p * 6.); return mix(mix(V(.96, .92, .74), V(1., .98, .88), f), mix(V(.96, .70, .24), V(1., .90, .56), f), g); }
  if (id == 205.) { GL = .5; DS = .4; return mix(V(.90, .95, .68), V(.50, .74, .30), ns(p * 6.)); }
  if (id > 249.5) { float f = id - 250.; vec3 c = krans(f + .5, 17.5, .76); vec3 k = p - V(c.x * 1.16, .33, c.z * .84); k.xy *= rot(.3 * sin(f * 5.)); k.zy *= rot(.25 * cos(f * 4.)); float l = length(k.xz); GL = .5; DS = .4; vec3 v = k.y > .02 ? mix(mix(V(.90, .96, .56), V(.44, .74, .18), smoothstep(.02, .10, l)), V(.16, .44, .10), smoothstep(.1, .7, sin(l * 110.)) * .8) : V(.20, .48, .12); return mix(v, V(.52, .28, .08), smoothstep(.62, .8, ns(p * 9.)) * g * .5); }
  if (id > 209.5) { float t; vec3 k = rat(p, int(id - 209.9), t); float l = length(k.xz) / .205; GL = .8; RW = 34.; DS = .35; vec3 c; if (t < .5) { c = mix(mix(V(.78, .86, .44), V(.96, .96, .70), smoothstep(.2, .6, l)), V(.10, .34, .12), smoothstep(.80, .90, l)); } else if (t < 1.5) { float a = atan(k.z, k.x); c = mix(V(.90, .18, .08), V(.98, .54, .20), smoothstep(.3, .4, l) * smoothstep(.8, .7, l) * smoothstep(.3, .6, abs(sin(a * 2.5)))); } else c = mix(V(.96, .42, .05), V(1., .60, .14), fb(p * 9.)); return mix(c, V(.40, .16, .05), smoothstep(.62, .8, ns(p * 10.)) * g * .55); }
  return gem(id, p, n); }
// hartige taart met spinazie en ei
void quiche(vec3 p, float g) { taart(p); O((vlak(p, .27 + (g > .5 ? .03 * (1. - dot(p.xz, p.xz)) : 0.), .84) - .012 * ns(p * 9.)) * .8, 206.);
  for (int i = 0; i < 12; i++) { float f = float(i); vec3 k = p - krans(f + 1.3, 13.6, .70) - V(0., .31, 0.); k.xz *= rot(f * 2.1); k.y -= .03 * sin(k.x * 22. + f); O(blad(k, .19, .12, .045) * .7, 207.); }
  for (int i = 0; i < 9; i++) { float f = float(i); vec3 k = p - krans(f + .2, 9.4, .70) - V(.08, .325, .05); k.xz *= rot(f * 1.7); O((doos(k, V(.07, .045, .06), .025) - .02 * ns(p * 15.)) * .8, 208.); } }
vec3 quicheverf(float id, vec3 p, vec3 n, float g) { GL = .5; DS = .4; if (id == 206.) { float f = fb(p * 6.); return mix(mix(V(.98, .86, .46), V(1., .94, .66), f), mix(V(.88, .58, .16), V(1., .84, .38), smoothstep(.3, .6, f)), g); } if (id == 207.) return mix(V(.08, .28, .09), V(.30, .60, .20), clamp(n.y * .4 + fb(p * 11.) * .8 - .3, 0., 1.)); if (id == 208.) return mix(V(1., .98, .92), V(.94, .72, .36), smoothstep(.55, .75, ns(p * 13.)) * g); return gem(id, p, n); }

#define PIZZA(p, S) O(pizzabodem(p, .085) * .85, 50.); O(max(smax(p.y - .075 - .035 * fb(p * 5.) - .012 * ns(p * 16.), length(p.xz) - .86 - .03 * ns(p * 7.), .04), -p.y) * .7, 51.); beleg(p, S, 2.);

//= pizza k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 1) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 1) : belegverf(id, p, n, 1, 2.); }

//= pizzamargherita k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 2) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 2) : belegverf(id, p, n, 2, 2.); }

//= pizzakip k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 3) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 3) : belegverf(id, p, n, 3, 2.); }

//= pizzamais k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 4) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 4) : belegverf(id, p, n, 4, 2.); }

//= pizzapompoen k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 5) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 5) : belegverf(id, p, n, 5, 2.); }

//= pizzawinter k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 6) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 6) : belegverf(id, p, n, 6, 2.); }

//= pizzapeer k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 7) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 7) : belegverf(id, p, n, 7, 2.); }

//= pizzawiet k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 8) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 8) : belegverf(id, p, n, 8, 2.); }

//= pizzaspinazie k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 9) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 9) : belegverf(id, p, n, 9, 2.); }

//= pizzazomer k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 10) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 10) : belegverf(id, p, n, 10, 2.); }

//= pizzabloemkool k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 11) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 11) : belegverf(id, p, n, 11, 2.); }

//= pizzaerwt k=0.95 b=2.25 h=0.05
void map(vec3 p) { PIZZA(p, 12) }
vec3 verf(float id, vec3 p, vec3 n) { return id == 50. ? pizzakorst(p, n) : id == 51. ? pizzakaas(p, 12) : belegverf(id, p, n, 12, 2.); }

//= gebakkenei k=0.8 b=2.3 h=0.05
void map(vec3 p) { bord(p); vec3 q = p - V(0., .035, 0.); q.xz *= rot(.6); float e = spiegelei(q, .72); O(e, 50.); dooier(q - V(-.05, .03, .05), .27);
  for (int i = 0; i < 5; i++) { float a = float(i) * .33 + 2.35; vec3 k = p - V(cos(a) * .74, .10, -sin(a) * .56 + .02); k.xz *= rot(a * 3.); O(blad(k, .17, .09, .04), 3.); } }
vec3 verf(float id, vec3 p, vec3 n) {
  if (id == 50.) { vec3 q = p; q.xz *= rot(.6); float a = atan(q.z, q.x), r = length(q.xz) / (.72 * (.86 + .10 * sin(a * 3. + 1.) + .06 * sin(a * 7.))); GL = .6; RW = 34.; DS = .45; float br = smoothstep(.86, 1., r + .16 * (ns(p * 14.) - .5)); vec3 k = mix(V(1., .99, .96), V(.93, .62, .24), br); k = mix(k, V(.55, .26, .08), smoothstep(.97, 1.05, r + .1 * ns(p * 20.))); float pep = step(.90, h3(floor(p * V(30., 1., 30.)))) * step(.6, n.y); return mix(k, V(.25, .18, .14), pep * .8); }
  return gem(id, p, n);
}

//= salade k=0.72 b=2.3 h=0.17
void map(vec3 p) {
  vec3 q = p - V(0., .42, 0.); q.y *= 1.2; O(kom(q, .96, .05), 8.); O(cil(p + V(0., .36, 0.), .42, .05, .03), 8.);
  O(ei(p - V(0., .36, 0.), V(.84, .20, .84)), 12.);
  for (int i = 0; i < 20; i++) { float f = float(i); vec3 c = krans(f, 20., .80); float hh = .60 - .22 * dot(c, c); vec3 k = p - V(c.x, hh, c.z); k.xz *= rot(-f * 2.39996 + .5 * h1(f)); k.xy *= rot(.35 + .5 * h1(f + 5.)); float gl = .035 * sin(k.x * 24. + f) * smoothstep(.02, .16, abs(k.z)); k.y -= gl; O(blad(k, .30, .19, .07) * .75, 60. + f); }
  for (int i = 0; i < 6; i++) { float f = float(i), a = f * 1.05 + .4; vec3 c = V(cos(a) * .50, .64, sin(a) * .50); vec3 k = p - c; k.xz *= rot(a); k.xy *= rot(.5); float t = ei(k, V(.17, .15, .17)); t = max(t, k.z - .015); O(t, 90. + f); }
  for (int i = 0; i < 4; i++) { float a = float(i) * 1.6 + 1.1; vec3 k = p - V(cos(a) * .22, .73, sin(a) * .22); k.zy *= rot(.4 * sin(a * 2.)); k.xy *= rot(.35 * cos(a)); O(ring(k, .10, .02), 11.); }
}
vec3 verf(float id, vec3 p, vec3 n) {
  if (id > 89.5) { float f = id - 90., a = f * 1.05 + .4; vec3 c = V(cos(a) * .50, .64, sin(a) * .50), k = p - c; k.xz *= rot(a); k.xy *= rot(.5); GL = .9; RW = 50.; DS = .3; if (k.z > .005) { float l = length(k.xy); return mix(V(.90, .16, .08), mix(V(.98, .50, .20), V(1., .82, .45), step(.75, h3(floor(p * 30.)))), smoothstep(.04, .06, l) * smoothstep(.135, .11, l)); } return V(.88, .12, .07); }
  if (id > 59.5) { float f = id - 60.; vec3 c = krans(f, 20., .80), k = p - V(c.x, .5, c.z); k.xz *= rot(-f * 2.39996 + .5 * h1(f)); float nerf = smoothstep(.03, .008, abs(k.z)) + .4 * smoothstep(.02, .0, abs(fract(k.x * 9. - abs(k.z) * 6.) - .5) - .04); GL = .35; DS = .55; float rd = length(k.xz / vec2(.30, .19)); vec3 a = mix(V(.72, .88, .36), V(.30, .64, .15), smoothstep(.2, 1., rd + .3 * h1(f) - .1)); return mix(a, V(.88, .96, .62), clamp(nerf, 0., 1.) * .55); }
  return gem(id, p, n);
}

//= wortelsoep k=0.72 b=2.3 h=0.12
void map(vec3 p) { soepje(p); for (int i = 0; i < 6; i++) { float f = float(i), a = f * 1.05 + .3; vec3 q = p - V(cos(a) * .52, .315, sin(a) * .52); q.xy *= rot(.25 * sin(f * 4.)); q.zy *= rot(.2 * cos(f * 3.)); O(schijf(q, .135, .03), 60.); }
  vec3 k = p - V(.02, .345, .0); O(kruid(k, .20), 3.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) return soepverf(p, n, V(.90, .42, .05), V(.99, .60, .14), .0); if (id == 60.) { GL = .6; DS = .4; float m = 9.; vec2 c; for (int i = 0; i < 6; i++) { float a = float(i) * 1.05 + .3, d = length(p.xz - vec2(cos(a), sin(a)) * .52); m = min(m, d); } return mix(V(1., .74, .26), V(.97, .46, .07), smoothstep(.04, .075, m)); } return gem(id, p, n); }

//= perentaart k=0.72 b=2.3 h=0.08
void map(vec3 p) { taart(p); O(vlak(p, .26, .84), 50.);
  for (int i = 0; i < 8; i++) { float a = float(i) * .7854 + .2; vec3 q = p; q.xz *= rot(a); q -= V(.45, .28, 0.); q.xy *= rot(-.10); float d = smin(ei(q - V(.10, 0., 0.), V(.19, .10, .155)), ei(q + V(.14, 0., 0.), V(.17, .07, .075)), .09); O(d * .85, 60. + float(i)); }
  vec3 k = p - V(0., .36, 0.); O(ei(k, V(.12, .06, .12)), 11.); k.y -= .06; O(kruid(k, .15), 3.); }
vec3 verf(float id, vec3 p, vec3 n) {
  if (id == 50.) { GL = .9; RW = 50.; DS = .5; return mix(V(.96, .76, .26), V(.99, .88, .52), fb(p * 6.)); }
  if (id > 59.5) { vec3 q = p; q.xz *= rot((id - 60.) * .7854 + .2); q -= V(.45, .28, 0.); GL = 1.; RW = 50.; DS = .5; float br = smoothstep(.62, .95, length(q.xz / vec2(.33, .17)) + .3 * (ns(p * 12.) - .5)); vec3 k = mix(V(.98, .92, .60), V(.86, .54, .16), br * .85); return mix(k, V(.70, .42, .14), smoothstep(.02, .0, abs(q.z) - .006) * step(-.2, q.x) * step(q.x, .16) * .6); }
  if (id == 5.) return korstverf(p, n);
  return gem(id, p, n);
}

//= tomatensoep k=0.72 b=2.3 h=0.12
void map(vec3 p) { soepje(p); vec3 k = p - V(.05, .35, .02); O(kruid(k, .26), 3.); for (int i = 0; i < 7; i++) { float f = float(i), a = f * .9 + .5, r = .46 + .16 * h1(f); O(doos(p - V(cos(a) * r, .315, sin(a) * r), V(.05, .045, .05), .02), 61.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) return soepverf(p, n, V(.80, .13, .05), V(.94, .30, .10), 1.); if (id == 61.) { GL = .2; return mix(V(.86, .58, .24), V(.97, .80, .48), n.y); } return gem(id, p, n); }

//= wietsoep k=0.72 b=2.3 h=0.12
void map(vec3 p) { soepje(p); vec3 k = p - V(-.12, .335, .05); k.xz *= rot(1.57); k.xy *= rot(.06); O(wietblad(k, .46), 60.); for (int i = 0; i < 6; i++) { float f = float(i), a = f * 1.05 + .2; O(ei(p - V(cos(a) * .66, .31, sin(a) * .66), V(.05, .025, .05)), 11.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) return soepverf(p, n, V(.30, .52, .10), V(.52, .74, .22), 1.); if (id == 60.) return wietkleur(p, n) * .85; return gem(id, p, n); }

//= pompoensoep k=0.72 b=2.3 h=0.12
void map(vec3 p) { soepje(p); for (int i = 0; i < 13; i++) { float f = float(i); vec3 c = krans(f, 13., .42); vec3 q = p - c - V(0., .315, 0.); q.xz *= rot(f * 1.7); O(ei(q, V(.075, .022, .042)), 60.); } vec3 k = p - V(.30, .34, -.20); O(kruid(k, .16), 3.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) return soepverf(p, n, V(.95, .50, .04), V(1., .68, .16), 1.); if (id == 60.) { GL = .5; return mix(V(.40, .50, .20), V(.72, .80, .42), n.y); } return gem(id, p, n); }

//= omelet k=0.75 b=2.3 h=0.06
float omel(vec3 p) { vec3 q = p - V(0., .06, -.06); float d = smin(ei(q, V(.80, .20, .46)), ei(q - V(0., .07, .10), V(.76, .17, .36)), .06); d += .014 * sin(p.x * 9. + p.z * 5.); return max(d, -(p.y - .02)) * .8; }
void map(vec3 p) { bord(p); O(omel(p), 50.); O(ei(p - V(0., .075, .42), V(.66, .05, .09)), 51.);
  for (int i = 0; i < 6; i++) { float f = float(i); vec3 q = p - V(-.55 + f * .22, .11 - .03 * abs(f - 2.5), .46 + .03 * sin(f * 9.) - .025 * abs(f - 2.5) * abs(f - 2.5)); O(doos(q, V(.055, .045, .05), .02), 52.); }
  for (int i = 0; i < 8; i++) { float f = float(i); vec3 q = p - V(-.5 + f * .145, .325 - .012 * (f - 3.5) * (f - 3.5), .02 + .10 * sin(f * 4.1)); q.xz *= rot(f * 1.3); O(blad(q, .055, .03, .01), 3.); }
  for (int i = 0; i < 3; i++) { float a = float(i) * .45 + 3.9; vec3 q = p - V(cos(a) * .66, .1, sin(a) * .62 ); O(ei(q, V(.13, .11, .13)), 2.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .35; DS = .4; float f = fb(p * 6. + 1.); return mix(V(.99, .82, .28), V(.82, .50, .12), smoothstep(.52, .74, f + .12 * n.y)); } if (id == 51.) { GL = .7; DS = .5; return V(1., .90, .50); } if (id == 52.) { GL = .8; return V(.88, .17, .09); } return gem(id, p, n); }

//= wietomelet k=0.75 b=2.3 h=0.06
float omel(vec3 p) { vec3 q = p - V(0., .06, -.06); float d = smin(ei(q, V(.80, .20, .46)), ei(q - V(0., .07, .10), V(.76, .17, .36)), .06); d += .014 * sin(p.x * 9. + p.z * 5.); return max(d, -(p.y - .02)) * .8; }
void map(vec3 p) { bord(p); O(omel(p), 50.); O(ei(p - V(0., .075, .42), V(.66, .05, .09)), 51.); vec3 k = p - V(-.02, .335, .22); k.xz *= rot(1.57); k.xy *= rot(-.32); O(wietblad(k, .50), 60.);
  for (int i = 0; i < 12; i++) { float f = float(i); vec3 q = p - V(-.58 + f * .105, .12 - .004 * (f - 5.5) * (f - 5.5) * .3, .48 - .0032 * (f - 5.5) * (f - 5.5)); q.xz *= rot(f * 2.3); O(blad(q, .06, .03, .015), 60.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .35; DS = .4; float f = fb(p * 6. + 1.); vec3 k = mix(V(.95, .86, .30), V(.76, .54, .12), smoothstep(.52, .74, f + .12 * n.y)); return mix(k, V(.30, .50, .14), smoothstep(.70, .78, ns(p * 13.))); } if (id == 51.) { GL = .7; DS = .5; return V(.92, .92, .50); } if (id == 60.) return wietkleur(p, n); return gem(id, p, n); }

//= aardbeientaart k=0.72 b=2.3 h=0.12
vec3 plek(float f) { if (f < 1.) return V(0., .40, 0.); if (f < 7.) { float a = f * 1.0472; return V(cos(a) * .33, .37, sin(a) * .33); } float a = f * .5236 + .26; return V(cos(a) * .66, .345, sin(a) * .66); }
void map(vec3 p) { taart(p); O(vlak(p, .27, .84) - .012 * ns(p * 9.), 50.); for (int i = 0; i < 19; i++) { float f = float(i); O(aardbeitje(p - plek(f), .155), 60. + f); } vec3 k = p - V(.10, .55, .12); k.xz *= rot(1.); O(kruid(k, .15), 3.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id > 59.5) return aardbeikleur(p, plek(id - 60.), .155); if (id == 50.) { GL = .6; DS = .5; return V(.99, .90, .66); } if (id == 5.) return korstverf(p, n); return gem(id, p, n); }

//= spacecake k=0.62 b=2.3 h=0.26
float stuk(vec3 q) { return doos(q, V(.70, .34, .42), .04); }
float glaz(vec3 q) { float drup = .10 + .10 * smoothstep(.2, 1., ns(V(q.x * 7., 1., q.z * 7.))) + .05 * ns(V(q.x * 15., 4., q.z * 15.)); return smax(doos(q - V(0., .03, 0.), V(.73, .35, .45), .07), -(q.y - .34 + drup), .03); }
void map(vec3 p) { bord(p); vec3 q = p - V(0., .40, 0.); q.xz *= rot(.42); O(stuk(q) * .9, 50.); O(glaz(q) * .8, 51.); vec3 k = q - V(-.12, .42, .02); k.xz *= rot(.35); O(wietblad(k, .40), 60.);
  for (int i = 0; i < 15; i++) { float f = float(i); vec3 s = q - V((h1(f) - .5) * 1.22, .39, (h1(f + 40.) - .5) * .7); s.xz *= rot(f * 1.9); O(cap(s, V(-.035, 0., 0.), V(.035, 0., 0.), .018, .018), 70. + mod(f, 4.)); } }
vec3 verf(float id, vec3 p, vec3 n) { vec3 q = p - V(0., .40, 0.); q.xz *= rot(.42); if (id == 50.) { GL = .12; float f = fb(q * 9.); vec3 k = mix(V(.27, .13, .06), V(.48, .26, .12), f); k = mix(k, V(.16, .07, .04), smoothstep(.66, .74, ns(q * 17.))); return mix(k, V(.99, .78, .88), smoothstep(.015, .0, abs(q.y + .03 + .012 * sin(q.x * 11. + q.z * 9.)) - .05)); } if (id == 51.) { GL = 1.; RW = 40.; DS = .4; return mix(V(.46, .28, .74), V(.72, .52, .96), clamp(n.y * .7 + .2 * ns(q * 4.), 0., 1.)); } if (id == 60.) return wietkleur(p, n) * 1.1; if (id > 69.5) { GL = .5; return id < 70.5 ? V(1., .88, .25) : id < 71.5 ? V(.45, .90, .95) : id < 72.5 ? V(1., .50, .68) : V(.98); } return gem(id, p, n); }

//= stoofpot k=0.66 b=2.35 h=0.12
void map(vec3 p) { vec3 q = p; float r = length(p.xz); O(max(abs(cil(p - V(0., .30, 0.), .86, .62, .08)) - .035, p.y - .50) * .8, 50.); O(ring(p - V(0., .50, 0.), .86, .045), 51.); q.x = abs(q.x); O(max(ring(q.xzy.xzy - V(.92, .32, 0.), .16, .045), -(q.x - .84)), 50.);
  O(max(max(p.y - .36 - .02 * fb(p * 6.), r - .84), .2 - p.y) * .8, 52.);
  for (int i = 0; i < 7; i++) { float f = float(i); vec3 c = krans(f + .3, 7., .66), k = p - c - V(0., .40, 0.); k.xz *= rot(f); k.xy *= rot(.3 * sin(f * 3.)); O((doos(k, V(.15, .10, .125), .06) - .02 * ns(p * 13.)) * .8, 14.); }
  for (int i = 0; i < 6; i++) { float f = float(i), a = f * 1.05 + .55; vec3 k = p - V(cos(a) * .52, .42, sin(a) * .52); k.xy *= rot(.5 * sin(f * 5.)); k.zy *= rot(.5 * cos(f * 4.)); O(cil(k, .10, .045, .02), 4.); }
  vec3 k = p - V(.06, .53, .10); O(kruid(k, .20), 3.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id < 51.5 && id > 49.5) { GL = .9; RW = 40.; return id < 50.5 ? V(.80, .15, .10) : V(.93, .34, .24); } if (id == 52.) { GL = .9; RW = 40.; return mix(V(.36, .15, .05), V(.60, .28, .10), fb(p * 7.)); } return gem(id, p, n); }

//= lentesalade k=0.72 b=2.3 h=0.17
void map(vec3 p) { vec3 q = p - V(0., .42, 0.); q.y *= 1.2; O(kom(q, .96, .05), 13.); O(cil(p + V(0., .36, 0.), .42, .05, .03), 13.); O(ei(p - V(0., .36, 0.), V(.84, .20, .84)), 12.);
  for (int i = 0; i < 18; i++) { float f = float(i); vec3 c = krans(f, 18., .80); vec3 k = p - V(c.x, .58 - .20 * dot(c, c), c.z); k.xz *= rot(-f * 2.39996 + .6 * h1(f)); k.xy *= rot(.35 + .5 * h1(f + 5.)); k.y -= .03 * sin(k.x * 22. + f) * smoothstep(.02, .16, abs(k.z)); O(blad(k, .27, .15, .06) * .75, 3.); }
  for (int i = 0; i < 9; i++) { float f = float(i); vec3 c = krans(f + .4, 9.2, .66); vec3 k = p - V(c.x, .70 - .22 * dot(c, c), c.z); k.xy *= rot(.5 * sin(f * 2.7)); k.zy *= rot(.3 + .4 * cos(f * 3.1)); O(cil(k, .145, .022, .015), 60. + f); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id > 59.5) { float f = id - 60.; vec3 c = krans(f + .4, 9.2, .66); vec3 k = p - V(c.x, .70 - .22 * dot(c, c), c.z); k.xy *= rot(.5 * sin(f * 2.7)); k.zy *= rot(.3 + .4 * cos(f * 3.1)); GL = .6; DS = .4; float r = length(k.xz); vec3 w = mix(V(.99, .97, .97), V(.96, .80, .86), smoothstep(.05, .0, r) * .7); return mix(w, V(.88, .14, .38), smoothstep(.115, .128, r)); } return gem(id, p, n); }

//= bietensalade k=0.72 b=2.3 h=0.17
void map(vec3 p) { vec3 q = p - V(0., .42, 0.); q.y *= 1.2; O(kom(q, .96, .05), 1.); O(cil(p + V(0., .36, 0.), .42, .05, .03), 1.); O(ei(p - V(0., .34, 0.), V(.86, .18, .86)), 12.);
  for (int i = 0; i < 22; i++) { float f = float(i); vec3 c = krans(f, 22., .76); vec3 k = p - V(c.x, .54 - .20 * dot(c, c), c.z); k.xz *= rot(f * 1.3); k.xy *= rot(.5 * sin(f * 4.)); O(doos(k, V(.095, .085, .095), .025), 50.); }
  for (int i = 0; i < 3; i++) { float a = float(i) * 2.094 + .9; vec3 k = p - V(cos(a) * .38, .66, sin(a) * .38); k.xz *= rot(a); k.xy *= rot(-.25); float d = max(ei(k, V(.20, .15, .145)), k.y - .02); O(d, 60. + float(i)); O(ei(k - V(.02, .015, 0.), V(.09, .035, .09)), 7.); }
  for (int i = 0; i < 6; i++) { float a = float(i) * 1.05 + .3; vec3 k = p - V(cos(a) * .72, .50, sin(a) * .72); k.xz *= rot(-a * 1.4); O(blad(k, .15, .08, .04), 3.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .9; RW = 40.; DS = .3; return mix(V(.50, .05, .22), V(.76, .14, .38), fb(p * 6.)); } if (id > 59.5) { GL = .5; DS = .5; return V(.99, .97, .92); } if (id == 1.) { GL = .5; RW = 40.; return V(.93, .93, .95); } return gem(id, p, n); }

//= maiskolf k=0.75 b=2.3 h=0.06
void kolf(vec3 p, float n) { float x = p.x / .62, r = .185 * sqrt(max(0., 1. - .62 * x * x * (.6 + .4 * step(0., x)))), a = atan(p.z, p.y); vec2 c = vec2(p.x * 13., a / 6.28318 * 14.); c.y += .5 * mod(floor(c.x), 2.); vec2 q = fract(c) - .5; float b = .022 * sqrt(max(0., 1. - dot(q, q) * 3.2)); O(max(length(p.yz) - r - b, abs(p.x) - .62) * .6, n); O(cap(p, V(.60, 0., 0.), V(.84, 0., 0.), .035, .03), 8.); O(cap(p, V(-.60, 0., 0.), V(-.80, 0., 0.), .06, .035), 3.); }
void map(vec3 p) { bord(p); vec3 q = p - V(0., .25, -.20); q.xz *= rot(.18); kolf(q, 50.); q = p - V(.02, .25, .26); q.xz *= rot(.10); kolf(q, 51.);
  vec3 b = p - V(-.05, .45, -.18); b.xz *= rot(.5); O(doos(b, V(.12, .055, .09), .03), 60.); O(ei(p - V(-.02, .41, -.13), V(.27, .05, .13)), 61.); O(ei(p - V(.16, .30, -.02), V(.05, .14, .05)), 61.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50. || id == 51.) { vec3 q = id == 50. ? p - V(0., .25, -.20) : p - V(.02, .25, .26); q.xz *= rot(id == 50. ? .18 : .10); float a = atan(q.z, q.y); vec2 c = vec2(q.x * 13., a / 6.28318 * 14.); c.y += .5 * mod(floor(c.x), 2.); vec2 f = fract(c) - .5; float h = h3(V(floor(c), id)); GL = .8; RW = 40.; DS = .4; vec3 k = mix(V(1., .80, .16), V(.99, .90, .38), h); k = mix(k, V(.62, .30, .06), step(.80, h) * .85); k = mix(k, V(.40, .18, .04), step(.93, h) * .8); return k * mix(.62, 1., smoothstep(.52, .36, length(f))); } if (id > 59.5) { GL = .9; RW = 40.; DS = .6; return id < 60.5 ? V(1., .95, .60) : V(1., .88, .42); } return gem(id, p, n); }

//= stamppot k=0.70 b=2.3 h=0.12
void map(vec3 p) { bord(p); float r = length(p.xz); vec3 q = p - V(0., .04, 0.); float d = ei(q, V(.80, .46, .74)) - .06 * (fb(p * 5.) - .5) - .025 * ns(p * 15.); d = smax(d, -(length((p - V(-.10, .60, .12)) / V(1.35, 1., 1.25)) - .22), .06); O(max(d, -p.y) * .7, 50.); O(max(length((p - V(-.10, .60, .12)) / V(1.35, 1., 1.25)) - .235, p.y - .47) * .8, 51.);
  vec3 w = p - V(.40, .40, .22); w.xz *= rot(-.5); w.xy *= rot(-.42); w.y += .5 * w.x * w.x; O(cap(w, V(-.28, 0., 0.), V(.30, 0., 0.), .105, .10), 60.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .2; DS = .3; vec3 k = mix(V(.86, .82, .46), V(.97, .93, .66), fb(p * 7.)); k = mix(k, V(.20, .44, .16), smoothstep(.53, .60, ns(p * 9. + 3.))); return mix(k, V(.95, .50, .12), smoothstep(.76, .80, ns(p * 10. + 20.))); } if (id == 51.) { GL = 1.1; RW = 50.; return V(.40, .17, .05); } if (id == 60.) { GL = .9; RW = 30.; return mix(V(.50, .18, .08), V(.76, .34, .16), fb(p * 8.)); } return gem(id, p, n); }

//= erwtensoep k=0.72 b=2.3 h=0.12
void map(vec3 p) { soepje(p); for (int i = 0; i < 17; i++) { float f = float(i); vec3 c = krans(f + 1., 18.5, .70); O(bol(p - c - V(0., .295, 0.), .062), 60.); } for (int i = 0; i < 6; i++) { float f = float(i), a = f * 1.05 + .7; O(doos(p - V(cos(a) * .60, .31, sin(a) * .60), V(.045, .035, .045), .015), 4.); } vec3 k = p - V(.03, .345, 0.); O(kruid(k, .24), 3.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) return soepverf(p, n, V(.46, .66, .20), V(.70, .84, .36), 1.); if (id == 60.) { GL = .9; RW = 34.; DS = .3; return mix(V(.30, .62, .10), V(.56, .86, .22), .4 + .5 * n.y); } return gem(id, p, n); }

//= preisoep k=0.72 b=2.3 h=0.12
vec3 rp(vec3 p, float f) { vec3 c = krans(f + .6, 11.5, .68); vec3 k = p - c - V(0., .318, 0.); k.xy *= rot(.22 * sin(f * 4.)); k.zy *= rot(.2 * cos(f * 3.)); return k; }
void map(vec3 p) { soepje(p); for (int i = 0; i < 11; i++) { vec3 k = rp(p, float(i)); float l = length(k.xz); O(max(l - .125, abs(k.y) - .028 - .010 * sin(l * 130.)) * .7, 60. + float(i)); } vec3 k = p - V(.12, .36, .06); O(kruid(k, .15), 3.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) return soepverf(p, n, V(.90, .88, .62), V(.98, .97, .82), .0); if (id > 59.5) { float f = id - 60., l = length(rp(p, f).xz); GL = .6; DS = .4; vec3 g = mix(V(.62, .82, .36), V(.30, .60, .22), h1(f)); return mix(mix(V(.98, .98, .80), g, smoothstep(.02, .12, l)), V(.24, .48, .16), smoothstep(.2, .8, sin(l * 130.)) * .6); } return gem(id, p, n); }

//= ratatouille k=0.80 b=2.5 h=0.10
void map(vec3 p) { schotel(p, 1, 1.); vec3 k = p - V(.02, .56, .02); O(kruid(k, .17), 3.); }
vec3 verf(float id, vec3 p, vec3 n) { return schotelverf(id, p, n, 1, 1.); }

//= bloemkoolschotel k=0.80 b=2.5 h=0.10
void map(vec3 p) { schotel(p, 2, 1.); for (int i = 0; i < 9; i++) { float f = float(i); vec3 c = krans(f, 9., .7); vec3 k = p - V(c.x * 1.1 + .1, .55 - .16 * dot(c, c), c.z * .8); k.xz *= rot(f * 2.); O(blad(k, .06, .035, .02), 3.); } }
vec3 verf(float id, vec3 p, vec3 n) { return schotelverf(id, p, n, 2, 1.); }

//= spruitjesschotel k=0.80 b=2.5 h=0.10
void map(vec3 p) { schotel(p, 3, 1.); }
vec3 verf(float id, vec3 p, vec3 n) { return schotelverf(id, p, n, 3, 1.); }

//= spinazietaart k=0.72 b=2.3 h=0.12
void map(vec3 p) { quiche(p, 1.); }
vec3 verf(float id, vec3 p, vec3 n) { return id == 5. ? korstverf(p, n) : quicheverf(id, p, n, 1.); }

//= bonensalade k=0.72 b=2.3 h=0.17
vec3 tw(vec3 p, float f) { float a = f * 1.2566 + .5; vec3 k = p - V(cos(a) * .50, .66, sin(a) * .50); k.xz *= rot(a); k.xy *= rot(.45); return k; }
void map(vec3 p) { vec3 q = p - V(0., .42, 0.); q.y *= 1.2; O(kom(q, .96, .05), 8.); O(cil(p + V(0., .36, 0.), .42, .05, .03), 8.); O(ei(p - V(0., .34, 0.), V(.84, .20, .84)), 12.);
  for (int i = 0; i < 40; i++) { float f = float(i); vec3 c = krans(f, 40., .70); vec3 k = p - V(c.x, .61 - .24 * dot(c, c) + .05 * h1(f), c.z); k.xz *= rot(f * 1.9); k.xy *= rot(.22 * sin(f * 3.)); k.z -= .3 * k.x * k.x; O(cap(k, V(-.26, 0., 0.), V(.26, 0., 0.), .055, .050) * .8, 100. + f); }
  for (int i = 0; i < 5; i++) { vec3 k = tw(p, float(i)); O(max(ei(k, V(.17, .15, .17)), k.z - .015), 90. + float(i)); }
  for (int i = 0; i < 5; i++) { float a = float(i) * 1.2566 + 1.1; vec3 k = p - V(cos(a) * .24, .73, sin(a) * .24); k.zy *= rot(.4 * sin(a * 2.)); k.xy *= rot(.35 * cos(a)); O(ring(k, .11, .02), 11.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id > 99.5) { GL = .9; RW = 34.; DS = .35; return mix(V(.16, .46, .10), V(.46, .78, .24), clamp(.5 * h1(id) + .4 * fb(p * 8.) + .2 * n.y, 0., 1.)); } if (id > 89.5) { vec3 k = tw(p, id - 90.); GL = .9; RW = 50.; DS = .3; if (k.z > .005) { float l = length(k.xy); return mix(V(.90, .16, .08), V(.98, .56, .24), smoothstep(.04, .06, l) * smoothstep(.135, .11, l)); } return V(.88, .12, .07); } return gem(id, p, n); }

//= loempia k=0.75 b=2.3 h=0.08
void rol(vec3 p, float n) { p.y += .0; float r = .165 + .012 * ns(p * 8.); O((doos(p, V(.62, r, r * 1.05), .12)) * .9, n); }
void map(vec3 p) { bord(p); vec3 q = p - V(-.02, .21, -.28); q.xz *= rot(.12); rol(q, 50.); q = p - V(.0, .21, .12); q.xz *= rot(.12); rol(q, 50.); 
  q = p - V(.03, .50, -.08); q.xz *= rot(-.10); float d = doos(q, V(.60, .165, .17), .12); O(max(d, q.x - .36), 50.); O(max(ei(q - V(.32, 0., 0.), V(.09, .13, .135)) - .04 * ns(p * 20.), -9.) * .7, 51.);
  O(cil(p - V(-.50, .12, .56), .23, .09, .04), 1.); O(vlak(p - V(-.50, .0, .56), .215, .19), 52.); vec3 k = p - V(.40, .1, .60); O(kruid(k, .2), 3.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .55; RW = 22.; float f = fb(p * 7.), l = smoothstep(.02, .0, abs(fract(p.x * 1.6 + p.z * 1.3 + p.y) - .5) - .02); vec3 k = mix(V(.80, .46, .13), V(.97, .74, .32), f + .15 * n.y); k = mix(k, V(.55, .26, .07), smoothstep(.66, .78, ns(p * 16.)) * .6); return mix(k, V(.60, .32, .10), l * .7); } if (id == 51.) { float f = ns(p * 17.); GL = .5; return f > .62 ? V(.98, .62, .16) : f > .45 ? V(.55, .76, .28) : f > .30 ? V(.96, .92, .74) : V(.82, .48, .34); } if (id == 52.) { GL = 1.2; RW = 50.; return V(.84, .14, .05); } if (id == 1.) { GL = .5; RW = 40.; return V(.93, .93, .95); } return gem(id, p, n); }

//= nasi k=0.72 b=2.3 h=0.12
void map(vec3 p) { bord(p); float d = ei(p - V(0., .02, 0.), V(.82, .42, .78)); O(d < .08 ? min(max(d - .0, rijst(p, .10)), d + .045) * .7 : d * .8, 50.);
  for (int i = 0; i < 16; i++) { float f = float(i); vec3 c = krans(f + 2., 18., .72); vec3 k = p - V(c.x, .42 * sqrt(max(.05, 1. - dot(c, c) * 1.4)) + .03, c.z); k.xz *= rot(f); float t = mod(f, 3.); O(t < .5 ? ei(k, V(.042)) : doos(k, V(.055, .035, .035), .012), 60. + t); }
  vec3 e = p - V(-.05, .44, .02); e.xy *= rot(.05); O(spiegelei(e, .40), 6.); dooier(e - V(0., .01, 0.), .165);
  vec3 s = p - V(.52, .20, .42); s.xz *= rot(.75); O(cap(s, V(-.42, .10, 0.), V(.50, -.02, 0.), .014, .014), 8.); for (int i = 0; i < 3; i++) O((doos(s - V(-.25 + .19 * float(i), .075 - .028 * float(i), 0.), V(.085, .075, .085), .04) - .012 * ns(p * 15.)) * .85, 64.);
  for (int i = 0; i < 3; i++) { vec3 k = p - V(-.66 + float(i) * .15, .13 + .03 * float(i), .42 + .09 * float(i)); k.xy *= rot(-.35); O(cil(k, .135, .018, .012), 65. + float(i)); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .35; DS = .4; float h = ns(p * 13.); return mix(V(.84, .58, .22), V(.99, .86, .50), h); } if (id == 60.) { GL = .6; return V(.40, .74, .20); } if (id == 61.) { GL = .5; return V(.94, .52, .48); } if (id == 62.) { GL = .5; return V(1., .80, .24); } if (id == 64.) { GL = .9; return mix(V(.55, .28, .08), V(.82, .52, .20), fb(p * 9.)); } if (id > 64.5) { float i = id - 65.; vec3 k = p - V(-.66 + i * .15, .13 + .03 * i, .42 + .09 * i); k.xy *= rot(-.35); GL = .6; DS = .5; return mix(V(.86, .95, .68), V(.26, .52, .18), smoothstep(.105, .12, length(k.xz))); } return gem(id, p, n); }

//= foeyonghai k=0.72 b=2.3 h=0.10
float om(vec3 p) { return ei(p - V(0., .08, -.02), V(.72, .34, .62)) - .05 * (fb(p * 4.) - .5); }
void map(vec3 p) { bord(p); O(max(om(p), -p.y) * .75, 50.); float a = atan(p.z, p.x), r = length(p.xz); float rand = .52 + .16 * sin(a * 5. + .6) + .06 * sin(a * 9.); O(max(om(p) - .035, r - rand) * .7, 51.); O(max(cil(p - V(0., .06, .02), .80 + .04 * sin(a * 7.), .035, .03), -9.) * .8, 51.);
  for (int i = 0; i < 12; i++) { float f = float(i); vec3 c = krans(f, 12., .5); vec3 k = p - V(c.x, .455 - .42 * dot(c, c), c.z); k.xz *= rot(f); O(ei(k, V(.05, .042, .05)), 60.); } vec3 k = p - V(.0, .50, .02); O(kruid(k, .17), 3.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .4; DS = .4; float f = fb(p * 6.); vec3 k = mix(V(.98, .80, .28), V(.80, .50, .13), smoothstep(.45, .72, f)); return mix(k, V(.55, .76, .30), smoothstep(.74, .80, ns(p * 12.))); } if (id == 51.) { GL = 1.2; RW = 40.; DS = .35; return mix(V(.86, .16, .05), V(.97, .36, .10), fb(p * 4.)); } if (id == 60.) { GL = .7; return V(.44, .78, .22); } return gem(id, p, n); }

//= babipangang k=0.72 b=2.3 h=0.10
vec3 bp(int i) { float f = float(i); return V(-.42 + .28 * mod(f, 4.) + (f > 3.5 ? .12 : 0.), f > 7.5 ? .46 : .26, f > 7.5 ? -.02 : f > 3.5 ? .24 : -.24); }
void map(vec3 p) { bord(p); float a = atan(p.z, p.x); O(cil(p - V(0., .06, 0.), .78 + .03 * sin(a * 6.), .05, .04) * .85, 51.);
  for (int i = 0; i < 10; i++) { float f = float(i); vec3 k = p - bp(i) + (f > 7.5 ? V(-.32, 0., 0.) * (f - 8.) * 0. + V(-.22 , 0., 0.) : V(0.)); k.xz *= rot(.25 * sin(f * 3.)); k.xy *= rot(.42); float d = doos(k, V(.10, .15, .22), .045); O(d, 60.); O(max(d - .028, -(k.y - .02 - .05 * sin(k.z * 14. + f))) * .8, 51.); }
  for (int i = 0; i < 12; i++) { float f = float(i), b = f * .5236; vec3 k = p - V(cos(b) * .74, .13, sin(b) * .70); k.xz *= rot(f * 2.1); O(cap(k, V(-.10, 0., 0.), V(.10, .02, 0.), .024, .02), 61. + mod(f, 2.)); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 51.) { GL = 1.2; RW = 36.; DS = .35; return mix(V(.90, .26, .03), V(1., .50, .08), fb(p * 4.)); } if (id == 60.) { GL = .5; float l = fract(p.y * 5. + .3 * ns(p * 6.)); return mix(mix(V(.62, .26, .12), V(.80, .42, .22), fb(p * 9.)), V(.98, .82, .64), step(.62, l) * .8); } if (id == 61.) { GL = .5; return V(.97, .95, .78); } if (id == 62.) { GL = .5; return V(.96, .62, .18); } return gem(id, p, n); }

//= rijsttafel k=0.80 b=2.45 h=0.06
void bakje(vec3 p, float n) { O(max(abs(cil(p - V(0., .20, 0.), .27, .20, .05)) - .022, p.y - .235) * .8, 13.); float d = vlak(p, .19, .245); O((d < .1 ? d - .04 * ns(p * 14. + n) : d) * .75, n); }
void map(vec3 p) { O(cil(p + V(0., .03, 0.), 1.10, .045, .03), 8.); O(ring(p - V(0., .03, 0.), 1.07, .05), 8.);
  for (int i = 0; i < 7; i++) { float a = float(i) * .8976 - .35; bakje(p - V(cos(a) * .74, .03, sin(a) * .74), 50. + float(i)); }
  O(max(abs(cil(p - V(0., .25, 0.), .36, .22, .06)) - .025, p.y - .29) * .8, 1.); vec3 q = p - V(0., .25, 0.); float d = ei(q, V(.34, .22, .34)); O(d < .06 ? min(max(d, rijst(p, .085)), d + .035) * .7 : d * .8, 60.); vec3 k = p - V(0., .49, .0); O(kruid(k, .14), 3.); }
vec3 verf(float id, vec3 p, vec3 n) { float s = ns(p * 13.); if (id == 13. ) { GL = .6; RW = 30.; return V(.26, .42, .76); } if (id == 1.) { GL = .5; return V(.94, .94, .96); } if (id == 60.) { GL = .3; DS = .5; return V(.97, .96, .92); }
  if (id > 49.5 && id < 57.) { GL = .9; RW = 30.; DS = .3; if (id < 50.5) return mix(V(.86, .18, .06), V(.97, .40, .12), s); if (id < 51.5) return mix(V(.22, .50, .14), V(.60, .80, .30), s); if (id < 52.5) return mix(V(.46, .22, .08), V(.70, .38, .16), s); if (id < 53.5) return mix(V(.95, .66, .12), V(1., .86, .38), s); if (id < 54.5) return mix(V(.93, .86, .66), V(.98, .55, .16), step(.6, s)); if (id < 55.5) return mix(V(.72, .10, .08), V(.90, .24, .12), s); return mix(V(.60, .36, .14), V(.84, .58, .28), s); } return gem(id, p, n); }

//= wortel k=0.35 b=2.2 h=0.0
vec3 dr(vec3 p) { p.xy *= rot(.72); return p; }
void map(vec3 p) { p = dr(p); float y = p.y; float r = .30 * smoothstep(-1.05, .55, y) * (1. - .3 * smoothstep(.35, .62, y)); O(max(smax(length(p.xz) - r - .012 * smoothstep(.75, .9, sin(y * 21. + 2. * sin(y * 5.))) * -1., y - .56, .16), -y - 1.02) * .7, 4.);
  for (int i = 0; i < 9; i++) { float f = float(i), a = f * 2.4; vec3 e = V(cos(a) * .30, 1.0 + .16 * h1(f), sin(a) * .28); O(cap(p, V(0., .5, 0.), e, .03, .02), 3.); vec3 q = p - mix(V(0., .5, 0.), e, .78); q.x -= 0.; O((ei(q, V(.12, .20, .12)) + .16 * (ns(p * 13. + f) - .5)) * .5, 12.); } }
vec3 verf(float id, vec3 p, vec3 n) { p = dr(p); if (id == 4.) { GL = .6; DS = .3; float g = smoothstep(.80, .95, sin(p.y * 21. + 2. * sin(p.y * 5.) + atan(p.z, p.x) * .5)); return mix(mix(V(.95, .44, .06), V(1., .62, .18), fb(p * 5.)), V(.70, .26, .03), g * .7); } if (id == 12.) { GL = .3; DS = .5; return mix(V(.16, .46, .12), V(.45, .74, .24), fb(p * 8.)); } return gem(id, p, n); }

//= sla k=0.85 b=2.35 h=0.12
void map(vec3 p) { float f; float d = krop(p, 0., f); O(d, 50. + f); O(ei(p - V(0., .30, 0.), V(.24, .26, .24)), 49.); }
vec3 verf(float id, vec3 p, vec3 n) { GL = .35; DS = .5; if (id < 49.5) return V(.86, .95, .56); float f = id - 50., laag = f < 7. ? 0. : f < 13. ? 1. : 2., a = f * (laag < .5 ? .8976 : laag < 1.5 ? 1.0472 : 1.5708) + laag * .5; vec3 k = p; k.xz *= rot(a); k.x -= .60 - .17 * laag; vec3 c = laag < .5 ? V(.26, .58, .14) : laag < 1.5 ? V(.46, .74, .20) : V(.70, .88, .38); c = mix(V(.86, .95, .60), c, smoothstep(-.40, .10, k.x + .3 * abs(k.z))); float nerf = max(smoothstep(.035, .01, abs(k.z)) * step(k.x, .3), .7 * smoothstep(.05, .01, abs(fract(k.x * 5. - abs(k.z) * 5.) - .5) - .02)); return mix(c * mix(.85, 1.1, fb(p * 6.)), V(.90, .97, .68), nerf * .55); }

//= tomaat k=0.5 b=2.3 h=0.02
void map(vec3 p) { float a = atan(p.z, p.x), r = length(p.xz); vec3 q = p; q.xz *= 1. + .035 * cos(a * 5.) ; float d = ei(q, V(.94, .80, .94)); d = smax(d, -(length(p - V(0., 1.02, 0.)) - .30), .22); O(d * .85, 2.); for (int i = 0; i < 6; i++) { float b = float(i) * 1.0472; vec3 k = p - V(0., .74, 0.); k.xz *= rot(b); k.y += .55 * k.x * k.x - .10 * k.x - .05 * sin(k.x * 9.); k.x -= .27; O(blad(k, .30, .085, .03) * .8, 3.); } O(cap(p, V(0., .72, 0.), V(.09, 1.02, .02), .05, .06), 12.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 2.) { GL = 1.1; RW = 40.; DS = .3; return mix(mix(V(.84, .10, .05), V(.95, .24, .08), fb(p * 2.)), V(.97, .56, .18), smoothstep(.6, .85, p.y) * smoothstep(.5, .1, length(p.xz)) * .5); } return gem(id, p, n); }

//= aardbei k=0.25 b=2.2 h=0.02
float lijf(vec3 p) { p.xy *= rot(.16); float k = 1. - .62 * smoothstep(.45, -1.05, p.y); vec3 q = V(p.x / k, p.y * .98 + .06, p.z / k); return (length(q) - .86) * .55; }
void map(vec3 p) { float d = lijf(p); if (d < .1) { vec3 r = p; r.xy *= rot(.16); vec2 g = vec2(atan(r.z, r.x) * 2.2 + .5 * mod(floor(r.y * 5.5), 2.), r.y * 5.5); g = fract(g) - .5; d += .018 * smoothstep(.34, .15, length(g * vec2(1., .75))); } O(d * .9, 50.); for (int i = 0; i < 8; i++) { float b = float(i) * .7854; vec3 k = p; k.xy *= rot(.16); k -= V(0., .74, 0.); k.xz *= rot(b); k.y += .75 * k.x * k.x - .16 * k.x; k.x -= .28; O(blad(k, .38, .17, .03) * .7, 3.); } vec3 s = p; s.xy *= rot(.16); O(cap(s, V(0., .72, 0.), V(.12, 1.04, 0.), .045, .05), 12.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { vec3 r = p; r.xy *= rot(.16); vec2 g = vec2(atan(r.z, r.x) * 2.2 + .5 * mod(floor(r.y * 5.5), 2.), r.y * 5.5); g = fract(g) - .5; GL = 1.; RW = 34.; DS = .3; vec3 k = mix(V(.84, .06, .08), V(.95, .20, .12), smoothstep(-.8, .6, r.y)); return mix(k, V(1., .84, .40), smoothstep(.20, .12, length(g * vec2(1., .75)))); } return gem(id, p, n); }

//= pompoen k=0.45 b=2.5 h=0.0
void map(vec3 p) { float a = atan(p.z, p.x), r = length(p.xz); float g = pow(abs(cos(a * 4.)), .55); vec3 q = p; q.xz /= .86 + .16 * g; float d = ei(q, V(1.0, .74, 1.0)); d = smax(d, -(length(p - V(0., .98, 0.)) - .32), .25); O(d * .7, 50.); O(cap(p, V(0., .55, 0.), V(.05, .92, .03), .13, .09) + .015 * cos(a * 5.), 51.); O(cap(p, V(.05, .92, .03), V(.24, 1.02, .06), .09, .08), 51.); vec3 k = p - V(-.34, .70, .22); k.xz *= rot(2.5); k.xy *= rot(-.2); O(blad(k, .30, .22, .06) * .8, 3.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { float a = atan(p.z, p.x), g = pow(abs(cos(a * 4.)), .55); GL = .6; RW = 24.; DS = .25; return mix(V(.80, .32, .03), mix(V(.96, .48, .05), V(1., .64, .14), fb(p * 4.)), smoothstep(.1, .8, g)); } if (id == 51.) { GL = .2; return mix(V(.36, .42, .14), V(.62, .66, .28), fb(p * V(20., 4., 20.))); } return gem(id, p, n); }

//= radijs k=0.3 b=2.3 h=0.06
void map(vec3 p) { p.xy *= rot(-.15); vec3 q = p + V(0., .32, 0.); O(smin(ei(q, V(.60, .56, .60)), cap(q, V(0., -.45, 0.), V(.06, -.88, 0.), .10, .01), .18), 50.); for (int i = 0; i < 6; i++) { float f = float(i), a = f * 1.0472 + .3; vec3 e = V(cos(a) * .42, .86 + .10 * sin(f * 3.), sin(a) * .34); O(cap(p, V(0., .18, 0.), e * V(.8, .7, .8), .04, .025), 51.); vec3 k = p - e * V(.92, .86, .92); k.xz *= rot(a); k.xy *= rot(1.0); k.y -= .03 * sin(k.x * 20.) ; O(blad(k, .34, .20, .05) * .7, 3.); } }
vec3 verf(float id, vec3 p, vec3 n) { p.xy *= rot(-.15); if (id == 50.) { GL = 1.; RW = 36.; DS = .35; float y = p.y + .32; return mix(V(.98, .92, .94), mix(V(.82, .08, .32), V(.95, .26, .50), fb(p * 3.)), smoothstep(-.50, -.34, y + .06 * ns(p * 8.))); } if (id == 51.) { DS = .4; return V(.62, .80, .34); } return gem(id, p, n); }

//= mais k=0.35 b=2.3 h=0.0
vec3 dr(vec3 p) { p.xy *= rot(.55); return p; }
void map(vec3 p) { p = dr(p); float y = p.y, r = .36 * sqrt(max(.02, 1. - pow(max(0., (y + .1)) / 1.05, 2.))) ; float a = atan(p.z, p.x); vec2 c = vec2(y * 10., a / 6.28318 * 13.); c.y += .5 * mod(floor(c.x), 2.); vec2 q = fract(c) - .5; O(max(length(p.xz) - r - .035 * sqrt(max(0., 1. - dot(q, q) * 3.2)), max(y - .94, -y - .55)) * .55, 50.);
  for (int i = 0; i < 5; i++) { float f = float(i), b = f * 1.2566 + .5; vec3 k = p; k.xz *= rot(b); float u = (k.y + .95) / 1.25; float x = .20 + .34 * sin(clamp(u, 0., 1.) * 1.9) + .18 * u * u; float w = .30 * sin(clamp(u, .06, 1.) * 3.05) + .03; float d = max(abs(k.x - x + k.z * k.z * 1.1) - .022, max(abs(k.z) - w, max(-k.y - .95, k.y - .35))); O(d * .5, 51.); } O(cap(p, V(0., -.85, 0.), V(0., -1.08, 0.), .12, .09), 51.); }
vec3 verf(float id, vec3 p, vec3 n) { p = dr(p); if (id == 50.) { float a = atan(p.z, p.x); vec2 c = vec2(p.y * 10., a / 6.28318 * 13.); c.y += .5 * mod(floor(c.x), 2.); vec2 q = fract(c) - .5; GL = .9; RW = 34.; DS = .4; return mix(V(.98, .74, .10), V(1., .90, .36), h3(V(floor(c), 2.))) * mix(.6, 1., smoothstep(.54, .36, length(q))); } GL = .3; DS = .5; float l = smoothstep(.5, 1., sin(atan(p.z, p.x) * 34.)); return mix(mix(V(.30, .56, .14), V(.58, .78, .30), smoothstep(-.9, .4, p.y)), V(.80, .90, .52), l * .4); }

//= biet k=0.3 b=2.3 h=0.06
void map(vec3 p) { p.xy *= rot(.12); vec3 q = p + V(0., .30, 0.); O(smin(ei(q, V(.68, .60, .68)), cap(q, V(0., -.48, 0.), V(-.05, -.90, 0.), .10, .01), .22) + .01 * sin(q.y * 26.) * smoothstep(-.1, .4, q.y), 50.); for (int i = 0; i < 6; i++) { float f = float(i), a = f * 1.0472 + .1; vec3 e = V(cos(a) * .44, .92 + .10 * sin(f * 3.), sin(a) * .34); O(cap(p, V(0., .22, 0.), e * V(.8, .72, .8), .05, .03), 51.); vec3 k = p - e * V(.92, .86, .92); k.xz *= rot(a); k.xy *= rot(1.05); k.y -= .035 * sin(k.x * 18. + abs(k.z) * 14.); O(blad(k, .36, .19, .05) * .7, 60. + f); } }
vec3 verf(float id, vec3 p, vec3 n) { p.xy *= rot(.12); if (id == 50.) { GL = .6; RW = 24.; DS = .2; return mix(V(.38, .05, .20), V(.66, .14, .36), fb(p * 4.)); } if (id == 51.) { GL = .6; DS = .3; return V(.80, .10, .30); } if (id > 59.5) { float f = id - 60., a = f * 1.0472 + .1; vec3 e = V(cos(a) * .44, .92 + .10 * sin(f * 3.), sin(a) * .34), k = p - e * V(.92, .86, .92); k.xz *= rot(a); GL = .35; DS = .5; return mix(V(.24, .54, .14), V(.82, .14, .34), smoothstep(.035, .012, abs(k.z)) * .9); } return gem(id, p, n); }

//= boerenkool k=0.35 b=2.35 h=0.0
vec3 kl(vec3 p, int i) { float f = float(i) - 1.; p -= V(f * .30, i == 1 ? .06 : -.04, i == 1 ? .16 : -.08); p.y += .85; p.xy *= rot(f * -.60); p.y -= .85; p.yz *= rot(-.25); return p; }
void map(vec3 p) { for (int i = 0; i < 3; i++) { vec3 k = kl(p, i); float y = k.y, w = .40 * sqrt(max(0., 1. - pow((y - .22) / .76, 2.))) ; float rn = smoothstep(.05, .34, abs(k.x)); float golf = .13 * rn * sin(y * 17. + sign(k.x) * 1.3 + float(i)) + .05 * rn * sin(y * 39. + k.x * 20.); float e = abs(k.x) - w - .045 * sin(y * 29. + float(i)); O(max(smax(e, abs(k.z - golf - .22 * abs(k.x)) - .03, .03), abs(y - .22) - .75) * .38, 50. + float(i)); O(cap(k, V(0., -1.02, 0.), V(0., .70, .03), .06, .018), 60.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id > 59.5) { GL = .4; return V(.82, .90, .62); } vec3 k = kl(p, int(id - 50.)); GL = .4; DS = .4; float nerf = smoothstep(.06, .02, abs(fract(k.y * 5. - abs(k.x) * 4.) - .5) - .01) * smoothstep(.34, .10, abs(k.x)); vec3 c = mix(V(.24, .58, .28), V(.52, .86, .46), fb(p * 7.) + .15 * n.y); c = mix(c, V(.66, .90, .58), smoothstep(.24, .42, abs(k.x)) * .6); return mix(c, V(.70, .88, .60), nerf * .6); }

//= spruitjes k=0.5 b=2.3 h=0.0
vec3 pl(int i) { return i == 0 ? V(-.50, -.26, .26) : i == 1 ? V(.50, -.26, .30) : i == 2 ? V(.02, -.22, -.42) : V(.02, .36, .06); }
void map(vec3 p) { for (int i = 0; i < 4; i++) { vec3 k = p - pl(i); k.xz *= rot(float(i) * 1.9); k.xy *= rot(.45 * sin(float(i) * 2. + 1.)); k.zy *= rot(.55); float d = length(k) - .46; for (int j = 0; j < 5; j++) { float a = float(j) * 1.2566; vec3 q = k; q.xz *= rot(a); float s = abs(length(q - V(.045, 0., 0.)) - .47 + .012 * float(j)) - .012; float v = length(vec2(q.z * 1.05, q.y + .06)) - .37; d = min(d, max(max(s, v), -q.x) * .6); } O(d, 50. + float(i)); O(cil(k + V(0., .46, 0.), .15, .05, .03), 60.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 60.) { GL = .3; return V(.90, .92, .68); } vec3 k = p - pl(int(id - 50.)); GL = .4; DS = .45; float a = atan(k.z, k.x); return mix(mix(V(.34, .58, .14), V(.62, .82, .30), fb(p * 4.) + .2 * n.y), V(.88, .96, .62), smoothstep(.93, 1., sin(a * 9. + 3. * k.y)) * .5); }

//= ei k=0.35 b=2.3 h=0.0
void map(vec3 p) { p.xy *= rot(-.22); float k = 1. - .22 * smoothstep(-.4, 1., p.y); O(ei(V(p.x / k, p.y, p.z / k), V(.74, .96, .74)) * .8, 50.); }
vec3 verf(float id, vec3 p, vec3 n) { GL = .35; RW = 14.; DS = .35; vec3 k = mix(V(.90, .66, .46), V(.97, .80, .62), fb(p * 2.)); return mix(k, V(.70, .42, .26), smoothstep(.72, .80, ns(p * 13.)) * .7); }

//= peer k=0.25 b=2.3 h=0.0
void map(vec3 p) { p.xy *= rot(-.14); float d = smin(ei(p + V(0., .34, 0.), V(.70, .62, .70)), ei(p - V(0., .36, 0.), V(.36, .46, .36)), .42); O(d * .85, 50.); O(cap(p, V(0., .74, 0.), V(.10, 1.06, 0.), .035, .045), 8.); vec3 k = p - V(.32, .98, .04); k.xy *= rot(-.25); O(blad(k, .28, .13, .05) * .8, 3.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .7; RW = 22.; DS = .3; vec3 k = mix(V(.66, .70, .12), V(.90, .88, .30), fb(p * 2.5) + .15); k = mix(k, V(.90, .46, .16), smoothstep(.3, .9, dot(n, normalize(V(.8, -.1, .5)))) * .7); return mix(k, V(.58, .42, .12), smoothstep(.74, .80, ns(p * 17.)) * .8); } return gem(id, p, n); }

//= vlees k=0.55 b=2.35 h=0.0
vec3 dr(vec3 p) { p.xz *= rot(.6); p.xy *= rot(-.10); return p; }
void map(vec3 p) { p = dr(p); O((smin(ei(p + V(.30, 0., 0.), V(.66, .50, .56)), cap(p, V(.0, 0., 0.), V(.52, -.04, 0.), .30, .13), .28) - .02 * ns(p * 7.)) * .85, 14.); O(cap(p, V(.45, -.04, 0.), V(.92, -.06, 0.), .085, .08), 11.); O(min(bol(p - V(.98, -.02, .09), .125), bol(p - V(.98, -.08, -.09), .125)), 11.); }
vec3 verf(float id, vec3 p, vec3 n) { p = dr(p); if (id == 14.) { GL = .9; RW = 22.; DS = .2; float f = fb(p * 4.); vec3 k = mix(V(.62, .28, .08), V(.93, .60, .22), f + .12 * n.y); return mix(k, V(.36, .14, .04), smoothstep(.66, .8, ns(p * 9. + 5.)) * .6); } GL = .4; return V(.97, .92, .80); }

//= wiet k=0.95 b=2.3 h=0.0
void map(vec3 p) { vec3 k = p - V(-.0, .22, .22); k.xz *= rot(1.5708); O(wietblad(k * V(1., 1., 1.) + V(.18, 0., 0.), 1.05), 60.); for (int i = 0; i < 3; i++) { float f = float(i); vec3 q = p - V(-.42 + .42 * f, .02, .62 - .10 * mod(f, 2.)); O((ei(q, V(.25, .20, .30)) + .05 * sin(q.x * 22.) * sin(q.z * 20. + f) * sin(q.y * 20.)) * .6, 61.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 60.) return wietkleur(p, n); GL = .3; DS = .4; float f = ns(p * 16.); return mix(mix(V(.24, .46, .14), V(.62, .78, .36), f), V(.88, .50, .14), smoothstep(.70, .78, ns(p * 11. + 9.))); }

//= spinazie k=0.45 b=2.35 h=0.02
vec3 sp(vec3 p, int i) { float f = float(i), r = i > 4 ? 1. : 0.; f -= r > .5 ? 6. : 2.; p.y += .74; p.z -= r * .16; p.xy *= rot(f * mix(-.27, -.30, r)); p.y -= .74 + .34 - .24 * r - .05 * abs(f); p.yz *= rot(-.22 - .14 * r); return p; } // waaier van bladeren uit een punt
void map(vec3 p) { for (int i = 0; i < 8; i++) { vec3 k = sp(p, i); float w = .30 * sqrt(max(.0, 1. - pow((k.y + .06) / .52, 2.))) * (1. - .25 * k.y); float bult = .035 * sin(k.y * 19. + abs(k.x) * 15. + float(i)) * smoothstep(.02, .14, abs(k.x)); float e = abs(k.x) - w; O(max(smax(e, abs(k.z - bult - .5 * abs(k.x)) - .026, .03), abs(k.y + .02) - .52) * .5, 50. + float(i)); O(cap(k, V(0., -1.18 , -.10), V(0., .30, .02), .05, .014), 60.); } O(ring(p + V(0., .50, -.04), .17, .055), 61.); for (int i = 0; i < 7; i++) { float a = float(i) * .9, r = i > 5 ? 0. : 1.; O(cap(p, V(cos(a) * .10 * r, -.45, sin(a) * .10 * r + .04), V(cos(a) * .19 * r, -.92, sin(a) * .16 * r + .06), .055, .06), 60.); }; }
vec3 verf(float id, vec3 p, vec3 n) { if (id > 60.5) { GL = .2; return V(.88, .70, .36); } if (id > 59.5) { GL = .5; DS = .4; return mix(V(.86, .24, .44), V(.62, .82, .36), smoothstep(-.62, -.25, p.y)); } vec3 k = sp(p, int(id - 50.)); GL = .5; RW = 20.; DS = .35; vec3 c = mix(V(.16, .46, .18), V(.38, .74, .30), fb(p * 6.) + .15 * n.y); float nerf = smoothstep(.05, .015, abs(fract(k.y * 5.5 - abs(k.x) * 4.) - .5) - .02) * smoothstep(.26, .08, abs(k.x)); return mix(c, V(.56, .82, .42), max(nerf * .55, smoothstep(.03, .01, abs(k.x)) * .7)); }

//= erwt k=0.75 b=2.3 h=0.05
vec3 pe(vec3 p, int i) { if (i == 0) { p -= V(-.02, .02, .30); p.xz *= rot(-.12); } else { p -= V(.02, .10, -.36); p.xz *= rot(.18); } p.z -= .16 * p.x * p.x - .06; return p; }
void map(vec3 p) { vec3 a = pe(p, 0), b = pe(p, 1); float w = .27 * sqrt(max(.0, 1. - pow(abs(a.x) / 1.02, 2.4))); vec3 q = a; float buis = length(q.yz) - w; O(max(max(abs(buis) - .022, q.y - .02), abs(a.x) - 1.02) * .6, 50.); for (int i = 0; i < 6; i++) { float f = float(i) - 2.5; O(bol(a - V(f * .305, .01, 0.), .165 - .018 * abs(f)), 51.); }
  float v = .23 * sqrt(max(.0, 1. - pow(abs(b.x) / 1.0, 2.4))); O(max(length(b.yz * V(1.15, 1., 1.).xy) - v - .018 * cos(b.x * 20.) * smoothstep(1., .5, abs(b.x)), abs(b.x) - 1.) * .6, 50.); O(cap(a, V(-1.0, 0., 0.), V(-1.14, .08, -.06), .035, .02), 52.); O(cap(b, V(-.98, 0., 0.), V(-1.12, .10, -.05), .035, .02), 52.); O(ei(a - V(-.96, .03, 0.), V(.12, .07, .13)), 52.); O(ei(b - V(-.92, .06, 0.), V(.13, .09, .13)), 52.); O(bol(p - V(.62, -.06, .74), .15), 51.); O(bol(p - V(-.52, -.06, .80), .14), 51.); }
vec3 verf(float id, vec3 p, vec3 n) { GL = .6; RW = 26.; DS = .4; if (id < 50.5) return mix(V(.30, .60, .12), V(.52, .80, .26), fb(p * 5.) + .15 * n.y); if (id < 51.5) return mix(V(.46, .78, .14), V(.72, .94, .32), fb(p * 4.) + .2 * n.y); return V(.34, .56, .16); }

//= boon k=0.6 b=2.35 h=0.02
vec3 bo(vec3 p, int i) { float f = float(i), laag = i > 5 ? 1. : 0.; f -= laag > .5 ? 8. : 2.5; p -= V(.05 * sin(float(i) * 2.3), .02 + .20 * laag, f * .235); p.xz *= rot(.35 + .13 * sin(float(i) * 1.9)); p.z -= .07 * sin(p.x * 2.2 + float(i)); p.y += .05 * p.x * p.x; return p; } // stapeltje dunne bonen
void map(vec3 p) { for (int i = 0; i < 11; i++) { vec3 k = bo(p, i); float r = .088 + .012 * cos(k.x * 17.) * smoothstep(.85, .5, abs(k.x)); O((cap(k, V(-.86, 0., 0.), V(.86, 0., 0.), r, r) ) * .75, 50. + float(i)); O(cap(k, V(.88, 0., 0.), V(1.02, .05, .03), .055, .022), 70.); O(cap(k, V(-.88, 0., 0.), V(-1.05, .04, -.05), .05, .006), 71.); } }
vec3 verf(float id, vec3 p, vec3 n) { GL = .7; RW = 28.; DS = .35; if (id > 69.5) return id > 70.5 ? V(.52, .78, .30) : V(.70, .82, .42); vec3 k = bo(p, int(id - 50.)); float t = h1(id); vec3 c = mix(V(.16, .46, .12), V(.40, .72, .22), .5 * t + .5 * fb(k * V(3., 9., 9.)) + .12 * n.y); return mix(c, V(.68, .90, .42), .35 * smoothstep(.02, .0, abs(k.z)) * step(0., n.y)); }

//= courgette k=0.6 b=2.35 h=0.02
vec3 co(vec3 p, int i) { if (i == 0) { p -= V(0., .0, .26); p.xz *= rot(.42); } else { p -= V(0., .06, -.34); p.xz *= rot(.62); } p.y -= .05 - .08 * p.x * p.x; return p; }
void map(vec3 p) { for (int i = 0; i < 2; i++) { vec3 k = co(p, i); float r = .235 + .035 * smoothstep(.2, -.8, k.x), a = atan(k.z, k.y); O((cap(k, V(-.76, 0., 0.), V(.66, 0., 0.), .27, .21) - .010 * cos(a * 8.)) * .8, 50. + float(i)); O((cap(k, V(.80, 0., 0.), V(1.06, .05, 0.), .12, .10) - .02 * cos(a * 5.)) * .8, 52.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id > 51.5) { GL = .2; return mix(V(.52, .60, .26), V(.80, .84, .50), fb(p * 9.)); } vec3 k = co(p, int(id - 50.)); float a = atan(k.z, k.y); GL = .9; RW = 34.; DS = .15; vec3 c = mix(V(.08, .30, .12), V(.24, .52, .18), smoothstep(-.2, .9, cos(a * 8.)) * .7 + .3 * fb(p * 5.)); return mix(c, V(.72, .86, .48), smoothstep(.70, .78, ns(k * V(16., 26., 26.))) * .8); }

//= paprika k=0.4 b=2.3 h=0.02
void map(vec3 p) { p.xy *= rot(-.10); vec3 q = p + V(0., .10, 0.); float a = atan(q.z, q.x) + .4, r = length(q.xz), y = q.y; float g = .80 + .13 * abs(cos(a * 2.)) - .10 * smoothstep(.1, -.8, y); vec3 e = q; e.xz /= g; float d = ei(e, V(.92, .80, .92)); d = smax(d, -(length(q - V(0., .98, 0.)) - .36), .28); d = smax(d, -(length(q - V(0., -.96, 0.)) - .30), .20); O(d * .6, 50.); O(ei(p - V(0., .50, 0.), V(.26, .06, .26)) + .02 * cos(a * 5.), 51.); O(cap(p, V(0., .48, 0.), V(.03, .82, .03), .08, .07), 51.); O(cap(p, V(.03, .82, .03), V(.14, .98, .06), .07, .10), 51.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id > 50.5) { GL = .4; DS = .3; return mix(V(.22, .48, .12), V(.50, .74, .26), fb(p * 7.) + .15 * n.y); } GL = 1.3; RW = 44.; DS = .25; return mix(V(.74, .05, .05), V(.96, .16, .08), fb(p * 2.5) + .2 * n.y); }

//= prei k=0.4 b=2.4 h=0.0
vec3 pr(vec3 p, int i) { float f = float(i) - 1.; p -= V(f * .30, i == 1 ? .06 : 0., i == 1 ? .14 : -.08); p.xy *= rot(.62 - f * .06); return p; }
void map(vec3 p) { for (int i = 0; i < 3; i++) { vec3 k = pr(p, i); O(cap(k, V(0., -.92, 0.), V(0., .12, 0.), .165, .15), 50.); O(ei(k + V(0., .94, 0.), V(.19, .10, .19)), 50.); for (int j = 0; j < 5; j++) { float s = float(j) - 2.; vec3 q = k - V(0., .05, .03 * s); q.xy *= rot(-s * .17); float u = clamp(q.y / 1.05, 0., 1.), w = .15 * (1. - .75 * u * u); O(max(max(abs(q.x) - w, abs(q.z - .5 * abs(q.x) - .10 * s * u) - .022), abs(q.y - .52) - .54) * .55, 51.); } for (int j = 0; j < 7; j++) { float a = float(j) * .9; O(cap(k, V(cos(a) * .08, -1., sin(a) * .08), V(cos(a) * .17, -1.17, sin(a) * .15), .014, .005), 52.); } } }
vec3 verf(float id, vec3 p, vec3 n) { vec3 k = pr(p, p.x < -.0 ? 1 : 1); float y = k.y; GL = .5; RW = 26.; DS = .4; if (id > 51.5) return V(.90, .84, .66); float str = .5 + .5 * sin(p.x * 60. + p.y * 40.); vec3 c = mix(V(.98, .97, .90), V(.76, .88, .52), smoothstep(-.50, .0, y)); c = mix(c, mix(V(.12, .38, .28), V(.36, .64, .46), fb(p * 6.) * .7 + .3 * str), smoothstep(.02, .42, y)); return c * mix(.93, 1.03, str); }

//= bloemkool k=0.55 b=2.35 h=0.04
void map(vec3 p) { float d = 9.; for (int i = 0; i < 26; i++) { float f = float(i), h = 1. - f / 26. * .95, a = f * 2.39996, r = sqrt(max(0., 1. - h * h)); vec3 c = V(cos(a) * r * .60, .08 + h * .46, sin(a) * r * .60); d = smin(d, bol(p - c, .17 + .03 * h1(f)), .05); } d += .022 * (ns(p * 17.) - .5) + .014 * (ns(p * 34.) - .5); O(d * .7, 50.); O(ei(p + V(0., .28, 0.), V(.56, .40, .56)), 51.);
  for (int i = 0; i < 9; i++) { float f = float(i), a = f * .698 + .2, o = mod(f, 2.); vec3 k = p; k.xz *= rot(a); k -= V(.70 + .05 * o, -.10 + .02 * o, 0.); k.xy *= rot(-1.05 + .12 * o); float g = .03 * sin(k.z * 24.) * smoothstep(.0, .5, k.x); k.y -= .30 * k.z * k.z + g; float e = length(k.xz / V(.56, .40, 0.).xy) - 1.; O(max(e * .40, abs(k.y) - .026) * .55, 60. + f); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id < 50.5) { GL = .15; DS = .5; float s = ns(p * 17.); return mix(V(.86, .76, .54), V(1., .97, .88), clamp(s * .7 + .45 + .2 * n.y, 0., 1.)); } if (id < 51.5) return V(.70, .82, .48); float f = id - 60., a = f * .698 + .2; vec3 k = p; k.xz *= rot(a); GL = .4; DS = .45; vec3 c = mix(V(.20, .50, .18), V(.46, .74, .34), fb(p * 6.) + .1 * n.y); float nerf = max(smoothstep(.045, .015, abs(k.z)), .6 * smoothstep(.06, .02, abs(fract(p.y * 5. - abs(k.z) * 4.) - .5) - .02)); return mix(c, V(.84, .94, .70), nerf * .7); }

//= tarwe k=0.35 b=2.35 h=0.02
vec3 ha(vec3 p, int i) { float f = float(i) - 2.; p.y += .62; p.z -= mod(float(i), 2.) * .16 - .08; p.xy *= rot(-f * .25); p.y -= .62 - .07 * abs(f); return p; } // vijf halmen uit een bosje
void map(vec3 p) { for (int i = 0; i < 5; i++) { vec3 k = ha(p, i); O(cap(k, V(0., -.62, 0.), V(0., .20, 0.), .035, .03), 60.);
    for (int j = 0; j < 6; j++) { float y = .16 + float(j) * .145, w = 1. - .07 * float(j); for (int s = 0; s < 2; s++) { vec3 q = k - V(s == 0 ? -.085 * w : .085 * w, y + (s == 0 ? 0. : .06), .02); q.xy *= rot(s == 0 ? -.35 : .35); O(ei(q, V(.085, .135, .095) * w) * .8, 50. + float(i)); } O(ei(k - V(0., y + .04, .09), V(.07, .12, .07) * w) * .8, 50. + float(i)); } O(cap(k, V(0., 1., 0.), V(0., 1.10, 0.), .035, .008), 60.); }
  for (int i = 0; i < 9; i++) { float f = float(i) - 4.; O(cap(p, V(f * .03, -.55, .04 * cos(f * 2.)), V(f * .085, -1.05, .10 * cos(f * 2.)), .036, .034), 60.); } O(ei(p + V(0., .60, 0.), V(.20, .085, .17)), 61.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id > 60.5) { GL = .5; return V(.82, .16, .14); } GL = .35; DS = .45; if (id > 59.5) return mix(V(.78, .56, .16), V(.94, .80, .40), fb(p * 9.)); return mix(V(.86, .54, .10), V(1., .84, .36), .6 * fb(p * 8.) + .4 * n.y + .15); }

//= gerst k=0.35 b=2.35 h=0.06
vec3 ge(vec3 p, int i) { float f = (float(i) - 1.) * 1.7; p.y += .62; p.z += f == 0. ? -.08 : .06; p.xy *= rot(-f * .27); p.y -= .62 - .07 * abs(f); p.x -= .16 * (f < 0. ? -1. : 1.) * max(0., p.y) * max(0., p.y); return p; }
void map(vec3 p) { for (int i = 0; i < 3; i++) { vec3 k = ge(p, i); O(cap(k, V(0., -.62, 0.), V(0., .10, 0.), .032, .028) * .8, 60.);
    for (int j = 0; j < 6; j++) { float y = .06 + float(j) * .10; for (int s = 0; s < 2; s++) { float t = s == 0 ? -1. : 1.; vec3 q = k - V(t * .10, y + .025 * t, .02); q.xy *= rot(t * .3); O(ei(q, V(.090, .115, .11)) * .7, 50.); O(cap(k, V(t * .09, y + .06, .03), V(t * (.27 - .018 * float(j)), y + .54, .06), .018, .009) * .7, 62.); } } }
  for (int i = 0; i < 9; i++) { float f = float(i) - 4.; O(cap(p, V(f * .03, -.55, .04 * cos(f * 2.)), V(f * .085, -1.05, .10 * cos(f * 2.)), .034, .032), 60.); } O(ei(p + V(0., .60, 0.), V(.20, .085, .17)), 61.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id > 61.5) { DS = .6; return V(.93, .82, .50); } if (id > 60.5) { GL = .5; return V(.16, .38, .74); } GL = .3; DS = .45; if (id > 59.5) return mix(V(.72, .60, .28), V(.92, .84, .52), fb(p * 9.)); return mix(V(.90, .74, .38), V(1., .95, .68), .6 * fb(p * 8.) + .4 * n.y + .15); }

//= hop k=0.4 b=2.3 h=0.0
vec3 ho(vec3 p, int i) { p -= i == 0 ? V(-.50, .02, -.05) : i == 1 ? V(.48, -.06, -.05) : V(-.02, -.34, .34); p.xy *= rot(i == 0 ? .22 : i == 1 ? -.20 : .03); return p; }
void map(vec3 p) { for (int i = 0; i < 3; i++) { vec3 k = ho(p, i); for (int j = 0; j < 6; j++) { float f = float(j), y = .34 - f * .15, r = .27 * sin((f + 1.6) / 7.4 * PI); float a = atan(k.z, k.x) + f * .628, s = 1.2566; a = mod(a + s * .5, s) - s * .5; vec3 q = V(cos(a) * length(k.xz), k.y, sin(a) * length(k.xz)); q -= V(r, y - .06, 0.); q.xy *= rot(-.38); O(ei(q, V(.085, .19, .17)) * .6, 50. + float(i)); } O(ei(k, V(.20, .42, .20)), 50. + float(i)); O(cap(k, V(0., .40, 0.), V(0., .62, 0.), .03, .03), 60.); }
  O(cap(p, V(-.62, .62, -.05), V(0., .86, -.10), .035, .04), 60.); O(cap(p, V(.58, .54, -.05), V(0., .86, -.10), .035, .04), 60.); O(cap(p, V(-.03, .26, .34), V(0., .86, -.10), .035, .04), 60.);
  for (int i = 0; i < 3; i++) { vec3 q = p - V(.42 + .02 * float(i), .66, .12); q.yz *= rot(-.9); q.xz *= rot(-.75 + .75 * float(i)); q.x -= .22; O(blad(q, .36, .17, .05), 61.); } }
vec3 verf(float id, vec3 p, vec3 n) { GL = .35; DS = .5; if (id > 60.5) return mix(V(.16, .44, .14), V(.40, .70, .24), fb(p * 7.) + .15 * n.y); if (id > 59.5) return V(.42, .58, .20); return mix(V(.48, .66, .16), V(.82, .94, .46), .5 * fb(p * 6.) + .45 * n.y + .25); }

//= brood k=0.55 b=2.35 h=0.16
float homp(vec3 q) { float d = ei(q - V(0., .06, 0.), V(.86, .44, .50)); d = smax(d, -q.y - .14, .08); for (int i = 0; i < 4; i++) { vec3 k = q - V(-.50 + .30 * float(i), .50, 0.); k.xz *= rot(.55); d = smax(d, -(length(V(k.x * 1.1, k.y * 1.5, max(abs(k.z) - .26, 0.) * .7)) - .085), .035); } return d - .008 * fb(q * 9.); }
vec3 bo(vec3 p) { vec3 q = p - V(-.10, .24, -.10); q.xz *= rot(-.22); return q; }
vec3 sn(vec3 p) { vec3 q = p - V(.40, .10, .58); q.xz *= rot(.35); q.yz *= rot(-1.36); return q; }
void map(vec3 p) { O(doos(p + V(0., .02, 0.), V(1.06, .05, .80), .06), 8.); vec3 q = bo(p); O(max(homp(q), q.x - .52) * .7, 50.); q = sn(p); O(max(max(ei(q - V(0., .06, 0.), V(.44, .40, .9)), -q.y - .22), abs(q.z) - .055) * .8, 51.); }
vec3 kruim(vec3 q) { GL = .08; DS = .6; return mix(V(.99, .91, .70), V(.84, .64, .36), smoothstep(.60, .74, ns(q * 17.)) * .8); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { vec3 q = bo(p); if (q.x > .508) return kruim(q); GL = .22; DS = .25; vec3 k = mix(V(.60, .29, .08), V(.93, .62, .24), clamp(fb(q * 5.) * .8 + .12, 0., 1.)); float s = 9.; for (int i = 0; i < 4; i++) { vec3 e = q - V(-.50 + .30 * float(i), .50, 0.); e.xz *= rot(.55); s = min(s, length(V(e.x * 1.1, e.y * 1.5, max(abs(e.z) - .26, 0.) * .7))); } k = mix(k, V(.99, .86, .56), smoothstep(.125, .08, s)); return mix(k, V(1., .97, .90), smoothstep(.56, .74, ns(q * 6. + 3.)) * smoothstep(.2, .8, n.y) * .55); }
  if (id == 51.) { vec3 q = sn(p); return abs(q.z) > .045 && ei(q - V(0., .06, 0.), V(.44, .40, .9)) < -.035 && q.y > -.185 ? kruim(q + 2.) : V(.78, .44, .15); } return gem(id, p, n); }
