// Decors en stappen van het kookspel. Zelfde licht en materialen als de gerechten. FASE = hoe ver het gerecht is (0 tot 1).
//@LIB
#undef VER
#define VER 13.
float baksteen(vec2 q, out float h) { vec2 b = q * V(2.6, 6., 0.).xy; b.x += .5 * mod(floor(b.y), 2.); h = h3(V(floor(b), 3.)); vec2 f = abs(fract(b) - .5); return smoothstep(.47, .41, max(f.x + .02, f.y - .02)); }
// keuken: tegelwand, houten blad, potjes en flessen achterin
void keuken(vec3 p) {
  float w = p.z + 1.75; if (w < .1) { vec2 t = fract(p.xy * 2.6 + .5) - .5; w -= .02 * smoothstep(.49, .43, max(abs(t.x), abs(t.y))); } O(w, 70.);
  O(p.y + .10, 71.); O(doos(p - V(0., 1.95, -1.62), V(2.6, .04, .20), .02), 8.);
  if (p.z < -.7) { float s = sign(p.x); vec3 q = p; q.x = abs(p.x);
    O(cil(q - V(1.78, .20, -1.42), .17, .30, .03), 72.); O(cil(q - V(1.78, .54, -1.42), .15, .05, .02), 8.);
    if (p.x < 0.) { O(smin(cil(p - V(-1.30, .22, -1.46), .13, .32, .04), cap(p, V(-1.30, .5, -1.46), V(-1.30, .86, -1.46), .05, .045), .12), 73.); O(cil(p - V(-1.30, .92, -1.46), .06, .06, .02), 8.); }
    else { O(cil(p - V(1.30, .10, -1.46), .20, .22, .04), 74.); for (int i = 0; i < 4; i++) { float f = float(i); vec3 e = V(1.30 + .18 * sin(f * 2.1), .82 + .12 * h1(f), -1.46 + .06 * cos(f * 3.)); O(cap(p, V(1.30, .2, -1.46), e, .022, .025), 8.); O(ei(p - e, V(.07, .12, .035)), 8.); } } } }
vec3 keukenverf(float id, vec3 p, vec3 n) {
  if (id == 70.) { vec2 c = floor(p.xy * 2.6 + .5), t = abs(fract(p.xy * 2.6 + .5) - .5); float h = h3(V(c, 5.)); GL = .5; RW = 20.; vec3 k = h > .88 ? V(.40, .62, .62) : h > .78 ? V(.86, .60, .42) : mix(V(.90, .84, .70), V(.99, .94, .80), h); return mix(k, V(.62, .52, .42), smoothstep(.44, .47, max(t.x, t.y))); }
  if (id == 71.) { GL = .22; float pl = p.z * 2.2; float r = fb(V(p.x * 1.6, 2., p.z * 14. + floor(pl) * 7.)); vec3 k = mix(V(.44, .23, .10), V(.74, .44, .21), r); return mix(k, V(.22, .10, .05), smoothstep(.46, .49, abs(fract(pl) - .5))); }
  if (id == 72.) { GL = .9; return p.x < 0. ? V(.86, .30, .18) : V(.30, .52, .72); } if (id == 73.) { GL = 1.; RW = 50.; return mix(V(.72, .62, .10), V(.94, .88, .60), smoothstep(.03, .0, abs(p.y - .20) - .10)); } if (id == 74.) { GL = .6; return mix(V(.90, .86, .76), V(.30, .44, .72), smoothstep(.02, .0, abs(p.y - .14) - .03)); }
  return gem(id, p, n); }
// ---- fornuis: zwart blad, rooster, blauwe vlammen
void fornuis(vec3 p) { keuken(p); O(doos(p + V(0., .09, .0), V(1.62, .06, 1.42), .04), 75.); O(ring(p - V(0., -.02, .05), .52, .05), 10.); vec3 q = p - V(0., .03, .05); for (int i = 0; i < 4; i++) { q.xz *= rot(.7854); O(doos(q, V(1.22, .03, .035), .015), 10.); }
  float a = atan(q.z, q.x), r = length(q.xz); O((length(vec2(r - .70, (p.y - .02) * .7)) - .055 * (.6 + .5 * sin(a * 22.))) * .5, 76.); }
vec3 fornuisverf(float id, vec3 p, vec3 n) { if (id == 75.) { GL = .7; RW = 14.; return V(.17, .18, .22); } if (id == 76.) { GL = 0.; DS = 1.; return mix(V(.20, .50, 1.4), V(1.2, 1.3, 1.6), smoothstep(.10, .0, p.y)); } return keukenverf(id, p, n); }
void koekenpan(vec3 p) { fornuis(p); vec3 q = p - V(0., .12, .05); float r = length(q.xz), w = 1.0 + .12 * q.y; O(max(abs(cil(q - V(0., .25, 0.), w + .03, .25, .06)) - .03, q.y - .24) * .8, 77.); O(cil(q + V(0., -.01, 0.), 1., .02, .01), 78.); vec3 h = q - V(1.0, .20, .28); h.xz *= rot(-.42); O(doos(h - V(.55, .03, 0.), V(.62, .045, .085), .04), 79.); O(doos(h - V(.02, .02, 0.), V(.10, .04, .11), .03), 9.); }
vec3 panverf(float id, vec3 p, vec3 n) { if (id == 77.) { GL = .9; RW = 20.; return p.y > .34 ? V(.42, .44, .50) : V(.20, .21, .26); } if (id == 78.) { GL = .5; RW = 10.; float r = length(p.xz - V(0., .05, 0.).xy); return V(.15, .15, .18) * (1. + .25 * sin(r * 60.)); } if (id == 79.) { GL = .6; return mix(V(.50, .20, .10), V(.70, .34, .18), fb(V(p.x * 3., p.y * 14., p.z * 14.))); } return fornuisverf(id, p, n); }
#define BP (p - V(0., .16, .05))
void soeppan(vec3 p) { fornuis(p); vec3 q = p - V(0., .08, .05); O(max(abs(cil(q - V(0., .50, 0.), 1.02, .50, .10)) - .035, q.y - .66) * .8, 80.); O(ring(q - V(0., .66, 0.), 1.02, .05), 81.); vec3 h = q; h.x = abs(h.x); O(max(length(vec2(length(h.xz - vec2(1.10, 0.)) - .20, h.y - .50)) - .055, .98 - h.x), 80.); }
vec3 soeppanverf(float id, vec3 p, vec3 n) { if (id == 80.) { GL = 1.; RW = 36.; return p.y > .2 && length(p.xz - vec2(0., .05)) < 1.01 ? V(.80, .74, .66) : V(.80, .15, .10); } if (id == 81.) { GL = 1.; RW = 30.; return V(.93, .36, .26); } return fornuisverf(id, p, n); }
#define SP (p - V(0., .56, .05))
float nat(vec3 q, float g) { return max(max(q.y - g, length(q.xz) - 1.0), -.3 - q.y) * .8; }
// borrelende bellen
float bellen(vec3 q, float n, float s, float sterk) { float d = 9.; for (int i = 0; i < 24; i++) { float f = float(i); if (f >= n) break; vec3 c = krans(f + h1(f + s), n, .90); d = min(d, bol(q - c, (.03 + .06 * h1(f * 3. + s)) * sterk)); } return d; }
// ---- aanrecht
void aanrecht(vec3 p) { keuken(p); }
void mengkom(vec3 p) { vec3 q = p - V(0., .62, .05); q.y *= 1.25; O(kom(q, 1.05, .045), 82.); O(ring(p - V(0., .62, .05), 1.05, .055), 82.); O(cil(p - V(0., -.06, .05), .5, .05, .03), 82.); }
vec3 komverf(float id, vec3 p, vec3 n) { if (id == 82.) { GL = .9; RW = 40.; return mix(V(.93, .91, .86), V(.26, .46, .76), smoothstep(.02, .0, abs(p.y - .44) - .045) * step(1.0, length(p.xz - vec2(0., .05)))); } return keukenverf(id, p, n); }
void plank(vec3 p) { aanrecht(p); O(doos(p - V(0., -.03, .12), V(1.30, .07, .80), .05), 83.); }
vec3 plankverf(float id, vec3 p, vec3 n) { if (id == 83.) { GL = .25; float r = fb(V(p.x * 2., p.y * 9., p.z * 16.)); return mix(V(.78, .54, .30), V(.94, .75, .48), r); } if (id == 84.) { GL = 1.2; RW = 50.; return V(.80, .84, .90); } return keukenverf(id, p, n); }
void mes(vec3 p, vec3 c, float a) { vec3 q = p - c; q.xz *= rot(a); O(max(doos(q - V(-.32, 0., 0.), V(.42, .012, .11), .01), dot(q.xz, normalize(vec2(-.35, 1.))) - .20) * .8, 84.); O(doos(q - V(.32, .02, -.02), V(.24, .035, .055), .03), 10.); }

//= pan-boter0 k=0.80 b=4 h=0.72
void map(vec3 p) { koekenpan(p); vec3 q = BP - V(.05, .08, 0.); q.xz *= rot(.4); O(doos(q, V(.24, .10, .15), .03), 50.); O(ei(BP - V(.05, .0, .03), V(.38, .03, .26)), 51.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .5; DS = .6; return V(1., .90, .48); } if (id == 51.) { GL = 1.2; DS = .5; return V(.96, .76, .24); } return panverf(id, p, n); }

//= pan-boter1 k=0.80 b=4 h=0.72
void map(vec3 p) { koekenpan(p); vec3 q = BP; float a = atan(q.z, q.x); O(max(length(q.xz) - .80 - .05 * sin(a * 5.) - .03 * sin(a * 9.), abs(q.y) - .025) * .8, 51.); O(bellen(q, 24., 1., .9), 52.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 51.) { GL = 1.3; RW = 40.; DS = .5; return V(.93, .70, .20); } if (id == 52.) { GL = 1.2; DS = .7; return V(1., .93, .66); } return panverf(id, p, n); }

//= pan-gebakkenei k=0.80 b=4 h=0.72
void map(vec3 p) { koekenpan(p); vec3 q = BP - V(0., .02, 0.); q.xz *= rot(.6); O(spiegelei(q, .82), 50.); dooier(q - V(-.05, .03, .05), .28); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { vec3 q = BP; q.xz *= rot(.6); float a = atan(q.z, q.x), r = length(q.xz) / (.82 * (.86 + .10 * sin(a * 3. + 1.) + .06 * sin(a * 7.))); GL = .7; RW = 34.; DS = .45; vec3 rauw = mix(V(.86, .85, .72), V(.62, .58, .46), smoothstep(.45, 1., r)); float br = smoothstep(.84, 1., r + .16 * (ns(p * 14.) - .5)); vec3 gaar = mix(V(1., .99, .96), V(.93, .60, .22), br); return mix(rauw, mix(gaar, V(.55, .26, .08), smoothstep(.97, 1.05, r + .1 * ns(p * 20.))), FASE); } if (id == 7.) { GL = 1.1; RW = 60.; DS = .5; return mix(V(1., .52, .04), V(1., .70, .10), FASE); } return panverf(id, p, n); }

//= pan-omelet k=0.80 b=4 h=0.72
float omel(vec3 p) { vec3 q = p - V(0., .06, -.06); float d = smin(ei(q, V(.90, .24, .52)), ei(q - V(0., .08, .12), V(.85, .20, .41)), .06); d += .016 * sin(p.x * 8. + p.z * 5.); return max(d, -(p.y - .02)) * .8; }
void map(vec3 p) { koekenpan(p); vec3 q = BP; if (FASE < .5) { O((cil(q - V(0., .03, 0.), .93 + .02 * sin(atan(q.z, q.x) * 7.), .04, .03) - .02 * ns(p * 6.)) * .8, 50.); for (int i = 0; i < 14; i++) { float f = float(i); vec3 k = q - krans(f, 14., .80) - V(0., .085, 0.); k.xz *= rot(f); O(doos(k, V(.07, .045, .06), .02), 52.); } } else { O(omel(q), 50.); for (int i = 0; i < 7; i++) { float f = float(i) - 3.; O(doos(q - V(f * .22, .12 - .01 * f * f, .55 - .03 * f * f), V(.065, .05, .055), .02), 52.); } for (int i = 0; i < 9; i++) { float f = float(i); vec3 k = q - V(-.6 + f * .15, .365 - .011 * (f - 4.) * (f - 4.), .02 + .12 * sin(f * 4.1)); k.xz *= rot(f * 1.3); O(blad(k, .07, .04, .01), 3.); } } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = mix(1., .35, FASE); DS = .4; float f = fb(p * 6. + 1.); return mix(mix(V(.99, .76, .18), V(1., .88, .42), smoothstep(.5, .7, f)), mix(V(.99, .82, .28), V(.82, .50, .12), smoothstep(.48, .72, f + .12 * n.y)), FASE); } if (id == 52.) { GL = .8; return V(.88, .17, .09); } return panverf(id, p, n); }

//= pan-wietomelet k=0.80 b=4 h=0.72
float omel(vec3 p) { vec3 q = p - V(0., .06, -.06); float d = smin(ei(q, V(.90, .24, .52)), ei(q - V(0., .08, .12), V(.85, .20, .41)), .06); d += .016 * sin(p.x * 8. + p.z * 5.); return max(d, -(p.y - .02)) * .8; }
void map(vec3 p) { koekenpan(p); vec3 q = BP; if (FASE < .5) { O((cil(q - V(0., .03, 0.), .93 + .02 * sin(atan(q.z, q.x) * 7.), .04, .03) - .02 * ns(p * 6.)) * .8, 50.); for (int i = 0; i < 16; i++) { float f = float(i); vec3 k = q - krans(f, 16., .82) - V(0., .095, 0.); k.xz *= rot(f * 1.7); O(blad(k, .11, .05, .03), 60.); } } else { O(omel(q), 50.); vec3 k = q - V(-.02, .375, .26); k.xz *= rot(1.57); k.xy *= rot(-.32); O(wietblad(k, .52), 60.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = mix(1., .35, FASE); DS = .4; float f = fb(p * 6. + 1.); return mix(mix(V(.90, .78, .22), V(.95, .90, .46), smoothstep(.5, .7, f)), mix(mix(V(.95, .86, .30), V(.76, .54, .12), smoothstep(.50, .74, f + .12 * n.y)), V(.30, .50, .14), smoothstep(.70, .78, ns(p * 13.))), FASE); } if (id == 60.) return wietkleur(p, n); return panverf(id, p, n); }

//= pan-maiskolf k=0.80 b=4 h=0.72
vec3 ko(vec3 p, float i) { vec3 q = BP - V(0., .20, -.44 + .44 * i); q.xz *= rot(.12 - .06 * i); return q; }
void map(vec3 p) { koekenpan(p); for (int i = 0; i < 3; i++) { vec3 k = ko(p, float(i)); float L = i == 1 ? .82 : .66, x = k.x / L, r = .185 * sqrt(max(0., 1. - .62 * x * x * (.6 + .4 * step(0., x)))), a = atan(k.z, k.y); vec2 c = vec2(k.x * 12., a / 6.28318 * 14.); c.y += .5 * mod(floor(c.x), 2.); vec2 q = fract(c) - .5; O(max(length(k.yz) - r - .022 * sqrt(max(0., 1. - dot(q, q) * 3.2)), abs(k.x) - L) * .6, 50. + float(i)); }
  if (FASE > .5) { O(doos(BP - V(-.12, .45, -.02), V(.12, .05, .09), .03), 60.); O(ei(BP - V(-.08, .40, .02), V(.32, .06, .17)), 61.); O(ei(BP - V(.22, .30, .20), V(.06, .15, .05)), 61.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id > 49.5 && id < 53.) { vec3 k = ko(p, id - 50.); float a = atan(k.z, k.y); vec2 c = vec2(k.x * 12., a / 6.28318 * 14.); c.y += .5 * mod(floor(c.x), 2.); vec2 f = fract(c) - .5; float h = h3(V(floor(c), id)); GL = .8; RW = 40.; DS = .4; vec3 g = mix(V(1., .80, .16), V(.99, .90, .38), h); g = mix(g, V(.62, .30, .06), step(.72, h) * .85); g = mix(g, V(.36, .16, .04), step(.90, h) * .85); return mix(mix(V(.97, .92, .56), V(.93, .95, .66), h), g, FASE) * mix(.62, 1., smoothstep(.52, .36, length(f))); } if (id > 59.5 && id < 62.) { GL = .9; RW = 40.; DS = .6; return id < 60.5 ? V(1., .95, .60) : V(1., .88, .42); } return panverf(id, p, n); }

//= pot-water0 k=0.80 b=4 h=0.95
void map(vec3 p) { soeppan(p); O(nat(SP, .004 * sin(length(SP.xz) * 20.)), 50.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = 1.2; RW = 70.; return mix(V(.40, .62, .74), V(.66, .82, .88), smoothstep(.4, .7, fb(p * V(3., 1., 7.)))); } return soeppanverf(id, p, n); }

//= pot-water1 k=0.80 b=4 h=0.95
void map(vec3 p) { soeppan(p); vec3 q = SP; O(smin(nat(q, .03 * (ns(p * 8.) - .5)), bellen(q, 24., 2., 1.6), .05), 50.); O(bellen(q - V(.04, .02, .03), 20., 7., 1.1), 51.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = 1.3; RW = 50.; DS = .3; return mix(V(.46, .68, .80), V(.86, .95, .98), smoothstep(.35, .75, fb(p * 7.) + .2 * smoothstep(.55, .62, p.y))); } if (id == 51.) { GL = 1.; DS = .5; return V(.93, .98, 1.); } return soeppanverf(id, p, n); }

//= pot-soep k=0.80 b=4 h=0.95
#ifndef SOORT
#define SOORT 0
#endif
void map(vec3 p) { soeppan(p); vec3 q = SP; O(FASE < .5 ? nat(q, .015 * (ns(p * 7.) - .5)) : smin(nat(q, .02 * fb(p * 5.)), bellen(q, 9., 3., 1.2), .06), 50.);
  int N = FASE < .5 ? 15 : (SOORT == 4 ? 12 : SOORT > 4 ? 9 : 0); for (int i = 0; i < 15; i++) { if (i >= N) break; float f = float(i); vec3 k = q - krans(f, 15., .84) - V(0., .015, 0.); k.xz *= rot(f * 1.3); k.xy *= rot(.45 * sin(f * 5.)); k.zy *= rot(.45 * cos(f * 4.));
#if SOORT == 0
    O(cil(k, .15 + .03 * h1(f), .05, .02), 4.);
#elif SOORT == 1
    float t = max(ei(k, V(.21, .18, .21)), k.y - .03); O(t, 100. + f);
#elif SOORT == 2
    if (mod(f, 3.) < 1.) { O(wietblad(k - V(-.1, .06, 0.), .26), 99.); } else O(max(ei(k, V(.19, .16, .19)), k.y - .03), 100. + f);
#elif SOORT == 3
    if (mod(f, 4.) < 1.) O(cil(k, .13, .05, .02), 4.); else O(doos(k, V(.15, .11, .13), .035), 97.);
#elif SOORT == 4
    if (mod(f, 5.) < 1.5) O(cil(k, .13, .05, .02), 4.); else O((doos(k, V(.18, .11, .14), .06) - .02 * ns(p * 13.)) * .8, 98.);
#elif SOORT == 5
    O(bol(k, .095), 96.); O(bol(k - V(.17, 0., .06), .09), 96.); O(bol(k - V(-.05, .01, .17), .09), 96.); if (mod(f, 5.) < 1.) O(cil(k + V(.16, -.03, .05), .12, .05, .02), 4.);
#elif SOORT == 6
    { float l = length(k.xz); O(max(l - .17, abs(k.y) - .06 - .012 * sin(l * 95.)) * .7, 110. + f); }
#endif
  }
#if SOORT != 4
  if (FASE > .5) { O(kruid(q - V(.05, .06, .05), .26), 3.); }
#endif
}
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { vec3 a, b;
#if SOORT == 0
  a = V(.90, .42, .05); b = V(.99, .60, .14);
#elif SOORT == 1
  a = V(.80, .13, .05); b = V(.94, .30, .10);
#elif SOORT == 2
  a = V(.30, .52, .10); b = V(.52, .74, .22);
#elif SOORT == 3
  a = V(.95, .50, .04); b = V(1., .68, .16);
#elif SOORT == 5
  a = V(.42, .62, .18); b = V(.70, .84, .36);
#elif SOORT == 6
  a = V(.88, .86, .60); b = V(.98, .97, .82);
#else
  a = V(.36, .15, .05); b = V(.60, .28, .10);
#endif
  GL = 1.; RW = 50.; DS = .35; float f = fb(p * 5. + 2.); vec3 q = SP; float an = atan(q.z, q.x), sw = smoothstep(.35, .7, sin(an * 3. + length(q.xz) * 9.) * .5 + .5); vec3 k = mix(a, b, clamp(f * .7 + sw * .4, 0., 1.)); return FASE < .5 ? mix(mix(V(.50, .70, .78), V(.80, .90, .93), smoothstep(.4, .7, fb(p * V(4., 1., 7.)))), b, .25) : k; }
  if (id == 96.) { GL = .9; RW = 34.; return mix(V(.30, .62, .10), V(.58, .88, .24), .4 + .5 * n.y); }
#if SOORT == 6
  if (id > 109.5) { float f = id - 110.; vec3 k = SP - krans(f, 15., .84) - V(0., .015, 0.); k.xz *= rot(f * 1.3); k.xy *= rot(.45 * sin(f * 5.)); k.zy *= rot(.45 * cos(f * 4.)); float l = length(k.xz); GL = .6; DS = .4; return mix(mix(V(.98, .98, .80), mix(V(.62, .82, .36), V(.30, .60, .22), h1(f)), smoothstep(.02, .16, l)), V(.22, .46, .14), smoothstep(.2, .8, sin(l * 95.)) * .6); }
#endif
  if (id == 97.) { GL = .4; DS = .3; return mix(V(.95, .50, .06), V(1., .68, .18), fb(p * 6.)); } if (id == 98.) { GL = .6; return mix(mix(V(.72, .30, .26), V(.90, .52, .44), fb(p * 7.)), mix(V(.42, .19, .08), V(.62, .32, .14), fb(p * 9.)), FASE); } if (id == 99.) return wietkleur(p, n);
  if (id > 99.5) { GL = 1.; RW = 40.; DS = .3; if (n.y > .75) { float f = id - 100.; vec2 c = krans(f, 15., .84).xz + vec2(0., .05); return kleurTomaatschijf(p, n, c, .20); } return V(.88, .13, .07); } return soeppanverf(id, p, n); }

//= pot-stamppot k=0.80 b=4 h=0.95
void map(vec3 p) { soeppan(p); vec3 q = SP; if (FASE < .5) { O(nat(q, -.03), 50.); for (int i = 0; i < 16; i++) { float f = float(i); vec3 k = q - krans(f, 16., .84) - V(0., .02, 0.); k.xz *= rot(f * 1.3); if (mod(f, 3.) < 1.) { O((ei(k, V(.24, .12, .22)) + .14 * (ns(k * 13. + f) - .5)) * .5, 51.); } else if (mod(f, 3.) < 2.) O(doos(k, V(.16, .13, .14), .06), 52.); else O(cil(k, .12, .06, .02), 4.); } }
  else { float r = length(q.xz); float d = max(q.y - .10 * (1. - r * r) - .10 * (fb(p * 5.) - .5) - .04 * ns(p * 14.) - .03 * sin(atan(q.z, q.x) * 2. + r * 14.), max(r - 1.0, -.3 - q.y)); O(d * .6, 53.); } }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = 1.2; return V(.62, .76, .68); } if (id == 51.) { DS = .4; return mix(V(.10, .34, .18), V(.42, .70, .36), fb(p * 9.)); } if (id == 52.) { GL = .4; DS = .4; return mix(V(.90, .80, .46), V(.99, .92, .64), fb(p * 5.)); } if (id == 53.) { GL = .25; DS = .3; vec3 k = mix(V(.86, .82, .46), V(.97, .93, .66), fb(p * 7.)); k = mix(k, V(.20, .44, .16), smoothstep(.53, .60, ns(p * 8. + 3.))); return mix(k, V(.95, .50, .12), smoothstep(.74, .78, ns(p * 9. + 20.))); } return soeppanverf(id, p, n); }

//= kom-beslag k=0.80 b=4 h=0.95
void map(vec3 p) { aanrecht(p); mengkom(p); vec3 q = p - V(0., .42, .05); float r = length(q.xz), a = atan(q.z, q.x); if (FASE < .5) { O(max(q.y - .14 * fb(p * 4.) - .05 * ns(p * 12.) , max(r - .98, -.3 - q.y)) * .6, 50.); O(ei(q - V(-.30, .12, .20), V(.20, .15, .20)), 7.); O(ei(q - V(.32, .12, .02), V(.20, .15, .20)), 7.); } else O(max(q.y - .06 - .035 * sin(r * 17. - a * 1.) * smoothstep(.0, .2, r), max(r - .98, -.3 - q.y)) * .6, 50.);
  vec3 g = p - V(.42, .52, .12); g.xy *= rot(-.62); g.zy *= rot(-.12); for (int i = 0; i < 4; i++) { vec3 k = g; k.xz *= rot(float(i) * .7854); float e = abs(length(k.xy / V(.20, .40, 0.).xy) - 1.) * .20; O(length(vec2(e, k.z)) - .018 + (k.y > .42 ? 9. : 0.), 9.); } O(cap(g, V(0., .38, 0.), V(0., .52, 0.), .05, .05), 9.); O(cap(g, V(0., .56, 0.), V(0., 1.15, 0.), .065, .075), 85.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { DS = .4;
#ifdef CHOCO
  GL = mix(.2, 1., FASE); return FASE < .5 ? mix(V(.34, .17, .08), V(.95, .90, .82), smoothstep(.48, .56, fb(p * 5.))) : mix(V(.30, .14, .06), V(.52, .28, .13), clamp(n.y * .3 + fb(p * 4.) * .8, 0., 1.));
#else
  GL = mix(.15, .9, FASE); return FASE < .5 ? mix(V(.93, .90, .84), V(1., .99, .96), fb(p * 6.)) : mix(V(.96, .82, .46), V(1., .93, .68), fb(p * 4.));
#endif
  } if (id == 85.) { GL = .6; return V(.82, .22, .14); } return komverf(id, p, n); }

//= plank-deeg k=0.80 b=4 h=0.72
void map(vec3 p) { plank(p); vec3 q = p - V(-.05, .04, .12); O(max(length(q.xz / vec2(1.15, .74)) - 1. - .12 * ns(p * 6.), abs(q.y) - .008) * .6, 51.); if (FASE < .5) O((ei(q - V(0., .26, 0.), V(.46, .36, .44)) - .03 * fb(p * 4.)) * .9, 50.); else { float a = atan(q.z, q.x); O((cil(q - V(0., .05, 0.), .80 + .02 * sin(a * 5.), .045, .035) - .015 * fb(p * 5.)) * .85, 50.); }
  vec3 r = p - (FASE < .5 ? V(.02, .16, .82) : V(.02, .22, .74)); r.xz *= rot(.08); O(cap(r, V(-.72, 0., 0.), V(.72, 0., 0.), .125, .125), 86.); O(cap(r, V(-1.05, 0., 0.), V(1.05, 0., 0.), .055, .055), 8.); }
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .15; DS = .4; return mix(V(.86, .66, .38), V(.95, .80, .54), fb(p * 5.)); } if (id == 51.) return mix(V(.94, .75, .48), V(.98, .95, .90), smoothstep(.35, .6, fb(p * 9.))); if (id == 86.) { GL = .5; return mix(V(.70, .42, .20), V(.90, .64, .36), fb(V(p.x * 2., p.y * 16., p.z * 16.))); } return plankverf(id, p, n); }

//= plank-snij k=0.80 b=4 h=0.72
#ifndef SOORT
#define SOORT 0
#endif
void map(vec3 p) { plank(p); mes(p, V(.98, .09, .50), -1.15); vec3 q = p - V(-.12, .04, .10);
#if SOORT == 0
  if (FASE < .5) { vec3 k = q - V(-.48, .30, .0); float f; float d = krop((k + V(0., .14, 0.)) / .56, 0., f) * .56; O(d, 50.); O((ei(q - V(.42, .25, -.02), V(.29, .25, .29))) * .9, 51.); vec3 s = q - V(.42, .47, -.02); for (int i = 0; i < 5; i++) { vec3 b = s; b.xz *= rot(float(i) * 1.2566); b.x -= .10; b.y += b.x * .2; O(blad(b, .11, .035, .02), 12.); } }
  else { for (int i = 0; i < 16; i++) { float f = float(i); vec3 k = q - V(-.52, .07, .0) - krans(f, 16., .46) - V(0., .12 * h1(f), 0.); k.xz *= rot(f * 1.3); k.xy *= rot(.4 * sin(f * 3.)); O(blad(k, .19, .11, .05) * .8, 50.); } for (int i = 0; i < 6; i++) { float f = float(i); vec3 k = q - V(.14 + .115 * f, .15, .10 * sin(f * 2.) ); k.xy *= rot(-.9); O(cil(k, .22, .03, .015), 60. + f); } }
#elif SOORT == 3
  if (FASE < .5) { for (int i = 0; i < 13; i++) { float f = float(i), laag = i > 7 ? 1. : 0.; vec3 k = q - V(-.42 + .03 * sin(f * 4.), .10 + .13 * laag, (laag > .5 ? f - 10. : f - 3.5) * .15); k.xz *= rot(.12 * sin(f * 2.3)); O(cap(k, V(-.55, 0., 0.), V(.55, .02, 0.), .07, .065), 58.); O(cap(k, V(.55, .02, 0.), V(.66, .06, .02), .04, .015), 12.); } O((ei(q - V(.46, .25, -.02), V(.28, .24, .28))) * .9, 51.); vec3 s = q - V(.46, .46, -.02); for (int i = 0; i < 5; i++) { vec3 b = s; b.xz *= rot(float(i) * 1.2566); b.x -= .10; b.y += b.x * .2; O(blad(b, .11, .035, .02), 12.); } }
  else { for (int i = 0; i < 26; i++) { float f = float(i); vec3 k = q - V(-.52, .08, .0) - krans(f, 26., .50) - V(0., .22 * (1. - f / 26.), 0.); k.xz *= rot(f * 1.7); k.xy *= rot(.2 * sin(f * 3.)); O(cap(k, V(-.13, 0., 0.), V(.13, 0., 0.), .06, .06), 58.); } for (int i = 0; i < 6; i++) { float f = float(i); vec3 k = q - V(.14 + .115 * f, .15, .10 * sin(f * 2.) ); k.xy *= rot(-.9); O(cil(k, .22, .03, .015), 60. + f); } }
#elif SOORT == 4
  if (FASE < .5) { vec3 k = q - V(-.42, .19, .34); k.xz *= rot(.12); float a = atan(k.z, k.y); O((cap(k, V(-.50, 0., 0.), V(.44, 0., 0.), .19, .16) - .008 * cos(a * 8.)) * .8, 59.); O(cap(k, V(.52, 0., 0.), V(.74, .04, 0.), .08, .07), 88.);
    O((ei(q - V(-.62, .27, -.30), V(.29, .25, .29))) * .9, 51.); vec3 s = q - V(-.62, .49, -.30); for (int i = 0; i < 5; i++) { vec3 b = s; b.xz *= rot(float(i) * 1.2566); b.x -= .10; b.y += b.x * .2; O(blad(b, .11, .035, .02), 12.); }
    k = q - V(.22, .33, -.18); a = atan(k.z, k.x) + .4; vec3 e = k; e.xz /= .84 + .12 * abs(cos(a * 2.)); O(smax(ei(e, V(.36, .33, .36)), -(length(k - V(0., .42, 0.)) - .16), .12) * .6, 57.); O(cap(k, V(0., .20, 0.), V(.06, .48, .03), .05, .06), 12.); }
  else { for (int i = 0; i < 21; i++) { float f = float(i), rij = floor(f / 7.); vec3 k = q - V(-.86 + .22 * (f - rij * 7.), .17, (rij - 1.) * .42); k.xy *= rot(-.85); if (rij < .5) O(cil(k, .20, .03, .015), 60. + f); else if (rij < 1.5) O(max(cil(k, .21, .03, .015), -(length(k.xz) - .13)), 57.); else O(cil(k, .18, .03, .015), 130. + f); } }
#elif SOORT == 1
  if (FASE < .5) { vec3 k = q - V(-.55, .30, .0); float f; float d = krop((k + V(0., .14, 0.)) / .54, 0., f) * .54; O(d, 50.); for (int i = 0; i < 4; i++) { float f = float(i); vec3 b = q - V(.18 + .30 * mod(f, 2.), .16, f < 2. ? -.22 : .22); O(smin(bol(b, .15), cap(b, V(0.), V(.10, -.08, .20), .05, .01), .06), 52.); O(cap(b, V(0., .1, 0.), V(-.06, .30, -.16), .03, .02), 3.); vec3 l = b - V(-.08, .32, -.20); l.xz *= rot(1.); O(blad(l, .16, .09, .03), 3.); } }
  else { for (int i = 0; i < 16; i++) { float f = float(i); vec3 k = q - V(-.52, .07, .0) - krans(f, 16., .46) - V(0., .12 * h1(f), 0.); k.xz *= rot(f * 1.3); k.xy *= rot(.4 * sin(f * 3.)); O(blad(k, .19, .11, .05) * .8, 50.); } for (int i = 0; i < 10; i++) { float f = float(i); vec3 k = q - V(.12 + .17 * mod(f, 5.), .09, f < 5. ? -.20 : .20); k.xy *= rot(-.5); O(cil(k, .15, .022, .012), 60. + f); } }
#else
  if (FASE < .5) { for (int i = 0; i < 1; i++) { vec3 b = q - V(-.45, .32, .0); O(smin(ei(b, V(.38, .33, .36)), cap(b, V(.3, -.1, .1), V(.62, -.22, .22), .08, .012), .14), 53.); for (int j = 0; j < 4; j++) { float f = float(j); vec3 e = V(-.62, .20 + .08 * f, -.34 + .16 * f); O(cap(b, V(-.25, .15, -.05), e, .035, .025), 54.); vec3 l = b - e * 1.12; l.xz *= rot(.3 * f); O(blad(l, .20, .11, .04), 3.); } } O(ei(q - V(.42, .22, .0), V(.27, .21, .21)), 55.); }
  else { for (int i = 0; i < 20; i++) { float f = float(i); vec3 k = q - V(-.45, .08, .0) - krans(f, 20., .50) - V(0., .22 * (1. - f / 20.), 0.); k.xz *= rot(f * 1.3); k.xy *= rot(.3 * sin(f * 3.)); O(doos(k, V(.085, .075, .085), .02), 53.); } for (int i = 0; i < 4; i++) { float f = float(i); vec3 k = q - V(.32 + .27 * mod(f, 2.), .12, f < 2. ? -.20 : .18); k.xz *= rot(f * 1.1); O(max(ei(k, V(.20, .16, .145)), k.y - .02), 56.); O(ei(k - V(.02, .015, 0.), V(.09, .035, .09)), 7.); } }
#endif
}
vec3 verf(float id, vec3 p, vec3 n) { if (id == 50.) { GL = .3; DS = .5; return mix(V(.28, .60, .14), V(.74, .90, .40), fb(p * 6.) + .1); } if (id == 51.) { GL = 1.1; RW = 40.; return V(.88, .13, .06); } if (id == 52.) { GL = 1.; DS = .3; return V(.88, .14, .38); } if (id == 53.) { GL = .8; DS = .2; return mix(V(.44, .05, .22), V(.72, .14, .38), fb(p * 5.)); } if (id == 54.) return V(.80, .10, .30); if (id == 55.) { GL = .35; return V(.95, .76, .56); } if (id == 56.) { GL = .5; DS = .5; return V(.99, .97, .92); }
  if (id == 57.) { GL = 1.1; RW = 40.; return mix(V(.76, .06, .05), V(.97, .20, .08), fb(p * 5.) + .15 * n.y); } if (id == 58.) { GL = .8; RW = 30.; return mix(V(.16, .46, .10), V(.46, .76, .24), fb(p * 6.) + .2 * n.y); }
#if SOORT == 4
  if (id == 88.) return V(.72, .78, .42); if (id == 59.) { GL = .9; RW = 34.; return mix(V(.08, .30, .12), V(.26, .54, .20), smoothstep(.4, .7, ns(V(p.x * 3., p.y * 22., p.z * 22.)))); }
  if ((id > 59.5 && id < 67.) || id > 129.5) { bool c = id > 129.5; float f = c ? id - 130. : id - 60., rij = floor(f / 7.); vec3 k = p - V(-.12, .04, .10) - V(-.86 + .22 * (f - rij * 7.), .17, (rij - 1.) * .42); k.xy *= rot(-.85); if (!c) return kleurTomaatschijf(k, V(0., 1., 0.), vec2(0.), .20); float l = length(k.xz) / .18; GL = .6; return mix(mix(V(.80, .88, .46), V(.96, .97, .72), smoothstep(.2, .6, l)), V(.12, .36, .12), smoothstep(.82, .92, l)); }
#endif
#if SOORT == 0 || SOORT == 3
  if (id > 59.5 && id < 67.) { float f = id - 60.; vec3 k = p - V(-.12, .04, .10) - V(.14 + .115 * f, .15, .10 * sin(f * 2.)); k.xy *= rot(-.9); return kleurTomaatschijf(k, V(0., 1., 0.), vec2(0.), .22); }
#elif SOORT == 1
  if (id > 59.5 && id < 70.) { float f = id - 60.; vec3 k = p - V(-.12, .04, .10) - V(.12 + .17 * mod(f, 5.), .09, f < 5. ? -.20 : .20); k.xy *= rot(-.5); GL = .6; DS = .4; return mix(V(.99, .97, .97), V(.88, .14, .38), smoothstep(.118, .132, length(k.xz))); }
#endif
  return plankverf(id, p, n); }

//= kom-sla k=0.80 b=4 h=0.95
#ifndef SOORT
#define SOORT 0
#endif
// FASE 0 = los op elkaar, 1 = gehusseld, 2 = met dressing
vec3 pk(float f) { vec3 c = FASE < .5 ? krans(f, 26., .52) : krans(f * 1.0 + .3, 9., .82); return V(c.x, (FASE < .5 ? .30 : .26) - .26 * dot(c, c), c.z); }
void map(vec3 p) { aanrecht(p); mengkom(p); vec3 q = p - V(0., .46, .05); O(ei(q + V(0., .06, 0.), V(.98, .20, .98)), 12.);
  for (int i = 0; i < 24; i++) { float f = float(i); vec3 c = krans(f, 24., .88); vec3 k = q - V(c.x, .16 - .16 * dot(c, c), c.z);
#if SOORT == 3
    k.xz *= rot(f * 1.9); k.xy *= rot(.2 * sin(f * 3.)); O(max(min(cap(k, V(-.27, 0., 0.), V(.27, 0., 0.), .06, .055), cap(k - V(.05, .05, .15), V(-.25, 0., 0.), V(.25, .03, .06), .06, .055)), length(q.xz) - .97) * .8, 57.); continue;
#endif
 k.xz *= rot(-f * 2.39996 + .6 * h1(f)); k.xy *= rot(.30 + .5 * h1(f + 5.)); k.y -= .035 * sin(k.x * 22. + f) * smoothstep(.02, .16, abs(k.z)); O(max(blad(k, .30, .18, .06), length(q.xz) - .97) * .75, 57.); }
  for (int i = 0; i < 9; i++) { float f = float(i); vec3 k = q - pk(f); k.xz *= rot(f * 1.7); k.xy *= rot(.45 * sin(f * 3.)); k.zy *= rot(.4 * cos(f * 2.));
#if SOORT == 0 || SOORT == 3
    O(max(ei(k, V(.20, .17, .20)), k.y - .02), 60. + f);
#elif SOORT == 1
    O(cil(k, .17, .025, .015), 60. + f);
#else
    if (f > 6.5) { O(max(ei(k, V(.21, .16, .15)), k.y - .02), 56.); O(ei(k - V(.02, .015, 0.), V(.09, .035, .09)), 7.); } else { O(doos(k, V(.10, .09, .10), .025), 53.); vec3 z = k - V(.16, -.03, .13); z.xz *= rot(.7); O(doos(z, V(.09, .08, .09), .025), 53.); }
#endif
  }
  if (FASE > 1.5) { float d = 9.; for (int i = 0; i < 3; i++) { float f = float(i) - 1.; vec3 k = q - V(0., .36 - .22 * dot(q.xz, q.xz), f * .34 + .13 * sin(q.x * 7. + f * 2.)); d = min(d, length(V(max(abs(q.x) - .62 + .12 * abs(f), 0.), k.y, k.z)) - .038); } O(d * .5, 58.); for (int i = 0; i < 14; i++) { float f = float(i); vec3 c = krans(f, 14., .72); O(bol(q - V(c.x, .33 - .2 * dot(c, c), c.z), .022), 59.); } } }
vec3 verf(float id, vec3 p, vec3 n) { float nat_ = FASE > 1.5 ? 1. : 0.; if (id == 57.) { GL = .3 + nat_ * .9; RW = 40.; DS = .5; return mix(V(.26, .58, .13), V(.70, .88, .36), fb(p * 6.) + .1); } if (id == 53.) { GL = .8 + nat_ * .5; DS = .2; return mix(V(.44, .05, .22), V(.76, .14, .38), fb(p * 5.)); } if (id == 56.) { GL = .5; DS = .5; return V(.99, .97, .92); } if (id == 58.) { GL = 1.; RW = 40.; DS = .5; return V(1., .97, .86); } if (id == 59.) { return V(.16, .12, .10); }
  if (id > 59.5 && id < 69.5) { float f = id - 60.; vec3 k = p - V(0., .46, .05) - pk(f); k.xz *= rot(f * 1.7); k.xy *= rot(.45 * sin(f * 3.)); k.zy *= rot(.4 * cos(f * 2.)); float l = length(k.xz);
#if SOORT == 1
    GL = .6; DS = .4; return mix(V(.99, .97, .97), V(.88, .14, .38), smoothstep(.135, .15, l));
#else
    if (k.y > .005) return kleurTomaatschijf(k, V(0., 1., 0.), vec2(0.), .19); GL = 1.; RW = 40.; return V(.88, .12, .07);
#endif
  } return komverf(id, p, n); }

//= oven-taart k=0.42 b=3.7 h=0.36
// een open oven, recht van voren. SOORT 0 = leeg, 1 = perentaart, 2 = aardbeientaart, 3 = spacecake, 4 = brood, 5 = spinazietaart, 6 = ratatouille, 7 = bloemkool, 8 = spruitjes
#ifndef SOORT
#define SOORT 0
#endif
float HEET() { return SOORT == 0 ? FASE : 1.; }
float sneden(vec3 q) { float s = 9.; for (int i = 0; i < 4; i++) { vec3 k = q - V(-.54 + .34 * float(i), .30 + .22 * FASE, .12); k.xz *= rot(.5); s = min(s, length(V(k.x * 1.1, k.y * 1.3, max(abs(k.z) - .24, 0.) * .7))); } return s; }
float deegbrood(vec3 q) { float d = ei(q - V(0., .10, 0.), V(.94, .28 + .20 * FASE, .46 + .05 * FASE)); d = smax(d, -q.y + .01, .06); return smax(d, -(sneden(q) - .07 - .02 * FASE), .04) - .01 * fb(q * 8.); }
#define ZON normalize(V(-.35, .9, .75))
#define LICHT V(1.10, 1.0, .88)
#define HEMEL V(.40, .42, .50)
#define GLOED(p, n) (p.z < .72 && abs(p.x) < 1.45 && p.y < 1.2 && p.y > -.5 ? V(1.15, .46, .12) * HEET() * (.35 + .65 * max(0., n.y * .4 + .5)) : V(0.))
void map(vec3 p) { vec3 q = p - V(0., .34, 0.); float gat = doos(q, V(1.38, .76, 1.05), .10); O(max(doos(p - V(0., .40, -.42), V(1.80, 1.46, 1.15), .05), -gat) * .9, 87.); O(max(abs(gat) - .03, q.z - .70), 88.); O(p.z + 1.7, 70.);
  O(doos(p - V(0., -.62, 1.30), V(1.60, .06, .66), .05), 87.); O(doos(p - V(0., -.57, 1.30), V(1.25, .035, .46), .03), 89.);
  for (int i = 0; i < 5; i++) { vec3 k = p - V(-1.2 + .6 * float(i), 1.52, .74); O(length(V(k.xy, max(abs(k.z) - .06, 0.))) - .12, 90.); O(doos(k - V(0., .05, .10), V(.015, .06, .06), .01), 6.); }
  for (int i = 0; i < 2; i++) { float y = i == 0 ? -.34 : 1.0; vec3 k = p - V(0., y, -.1); k.z = mod(k.z + .15, .30) - .15; O(max(length(k.yz) - .035, max(abs(p.x) - 1.2, abs(p.z + .1) - .62)), 91.); }
  vec3 r = p + V(0., .14, 0.); r.x = mod(r.x + .11, .22) - .11; O(max(length(r.xy) - .016, max(abs(p.x) - 1.34, abs(p.z) - .74)) * .8, 9.); O(length(vec2(p.y + .14, p.z - .72)) - .022 + max(abs(p.x) - 1.34, 0.), 9.);
#if SOORT > 0
  vec3 t = (p - V(0., -.05, .05)) / .92;
#if SOORT == 4
  { vec3 c = p - V(0., -.08, .10); O(doos(c, V(1.10, .02, .60), .02), 89.); O(deegbrood(c) * .7, 52.); }
#elif SOORT == 5
  quiche(t, FASE);
#elif SOORT > 5
  schotel(t + V(0., .02, 0.), SOORT - 5, FASE);
#elif SOORT < 3
  { vec2 m = M; M = vec2(1e5, 0.); taart(t); O(vlak(t, .26 + (FASE > .5 ? .04 * (1. - dot(t.xz, t.xz)) : 0.), .84), 50.);
#if SOORT == 1
  for (int i = 0; i < 8; i++) { float a = float(i) * .7854 + .2; vec3 q = t; q.xz *= rot(a); q -= V(.45, .28, 0.); q.xy *= rot(-.10); O(smin(ei(q - V(.10, 0., 0.), V(.19, .10, .155)), ei(q + V(.14, 0., 0.), V(.17, .07, .075)), .09) * .85, 60.); }
#else
  for (int i = 0; i < 19; i++) { float f = float(i), a = f < 7. ? f * 1.0472 : f * .5236 + .26, rr = f < 1. ? 0. : f < 7. ? .33 : .66; O(aardbeitje(t - V(cos(a) * rr, .33, sin(a) * rr), .15), 100. + f); }
#endif
  if (m.x < M.x) M = m; }
#else
  { vec3 c = t - V(0., .16, 0.); O(max(abs(doos(c, V(.98, .20, .60), .06)) - .025, c.y - .17) * .8, 92.); float bult = FASE > .5 ? .20 * (1. - pow(abs(c.x) / 1., 2.)) * (1. - pow(abs(c.z) / .62, 2.)) + .03 * fb(p * 6.) : -.03; O(max(max(abs(c.x) - .94, abs(c.z) - .56), max(c.y - .14 - bult, -c.y - .1)) * .6, 51.); }
#endif
#endif
}
vec3 verf(float id, vec3 p, vec3 n) {
#if SOORT > 4
  { vec3 t = (p - V(0., -.05, .05)) / .92; if (id > 199.5) return SOORT == 5 ? quicheverf(id, t, n, FASE) : schotelverf(id, t + V(0., .02, 0.), n, SOORT - 5, FASE); }
#endif
  if (id == 87.) { GL = .8; RW = 20.; return p.y > 1.28 ? V(.80, .78, .74) : V(.74, .72, .68); } if (id == 88.) { GL = .3; return mix(V(.13, .12, .15), V(.42, .15, .07), HEET()); } if (id == 89.) { GL = 1.4; RW = 30.; return V(.16, .17, .22); } if (id == 90.) { GL = 1.; return V(.24, .25, .30); } if (id == 91.) { GL = .3; DS = 1.; return mix(V(.24, .20, .22), V(2.4, .70, .16), HEET()); } if (id == 92.) { GL = 1.; return V(.30, .32, .38); }
  if (id == 50.) { GL = .9; DS = .5; return mix(V(.98, .92, .72), mix(V(.92, .66, .20), V(.99, .82, .42), fb(p * 6.)), FASE); } if (id == 5.) return mix(V(.97, .90, .72), korstverf(p, n), FASE); if (id == 60.) { GL = 1.; DS = .5; return mix(V(.95, .95, .74), mix(V(.96, .80, .40), V(.80, .46, .13), smoothstep(.45, .7, fb(p * 7.))), FASE); }
  if (id > 99.5) { GL = .9; DS = .3; vec3 q = p * 9.; return mix(mix(V(.95, .22, .18), V(1., .40, .28), ns(q)), mix(V(.66, .05, .08), V(.88, .14, .10), ns(q)), FASE); }
  if (id == 51.) { GL = mix(1., .2, FASE); float f = fb(p * 7.); return mix(mix(V(.42, .22, .11), V(.56, .32, .18), f), mix(V(.26, .12, .05), V(.52, .28, .12), f), FASE) * (FASE > .5 && ns(V(p.x * 3., 1., p.z * 14.)) > .74 ? .6 : 1.); }
  if (id == 52.) { vec3 q = p - V(0., -.08, .10); GL = .2; DS = .3; vec3 k = mix(V(.94, .84, .62), mix(V(.40, .17, .05), V(.74, .42, .15), clamp(fb(q * 5.) + .1, 0., 1.)), FASE); return mix(k, V(1., .90, .64), smoothstep(.12, .08, sneden(q))); }
  if (id == 70.) return keukenverf(id, p, n); return gem(id, p, n); }

//= buiten-pizza k=0.50 b=3.7 h=0.44
// de stenen pizzaoven op het terras. SOORT 0 = zonder pizza, verder de soorten uit gerechten.glsl
#ifndef SOORT
#define SOORT 0
#endif
float HEET() { return SOORT == 0 ? .35 + .65 * FASE : 1.; }
#define ZON normalize(V(-.40, .85, .75))
#define GLOED(p, n) (p.z < .62 && length(V(p.x / 1.42, (p.y + .1) / 1.35, 0.)) < 1.02 ? V(1.7, .66, .16) * HEET() * clamp(1.25 - .45 * length(p - V(-.85, .1, -.1)), .25, 1.2) : V(0.))
void map(vec3 p) { float binnen = max(length(V(p.x / 1.36, (p.y + .12) / 1.26, max(-p.z - .5, 0.) / .9)) - 1., -(p.y + .12)); float boog = length(vec2(p.x / 1.36, (p.y + .12) / 1.26));
  O(max(max(length(V(p.x / 1.95, (p.y + .3) / 2.05, (p.z + .5) / 1.6)) - 1., -(binnen - .0)), p.z - .55) * .7, 93.); O(max(max(abs(boog - 1.13) - .13, abs(p.z - .50) - .16), -(p.y + .12)) * .9, 94.); O(max(abs(binnen) - .02, p.z - .5) * .8, 95.);
  O(doos(p - V(0., -.27, .2), V(2.3, .15, 1.35), .04), 96.); O(p.z + 2.6, 98.);
  for (int i = 0; i < 4; i++) { float f = float(i); vec3 q = p - V(-.92, -.04 + .11 * mod(f, 2.), -.20 + .10 * f); q.xz *= rot(.9 * sin(f * 2.) + .3); O(cap(q, V(-.24, 0., 0.), V(.26, 0., 0.), .075, .07), 97.); }
  for (int i = 0; i < 7; i++) { float f = float(i), h = (.50 + .45 * h1(f)) * (.35 + .75 * HEET()); vec3 q = p - V(-1.10 + .085 * f, .04, .02 + .10 * sin(f * 4.)); q.x += .07 * sin(q.y * 9. + f * 2.); float u = clamp(q.y / h, 0., 1.); O((length(q.xz) - .13 * (1. - u) * (.5 + 1.2 * u)) * .5 + max(q.y - h, 0.) + max(-q.y, 0.), 99.); }
#if SOORT > 0
  vec3 t = (p - V(.24, -.12, .28)) / .92; O(pizzabodem(t, mix(.075, .105, FASE)) * .85, 50.); float hk = .075 + .035 * fb(t * 5.) + .012 * ns(t * 16.) + (FASE > .5 ? .03 * smoothstep(.6, .8, ns(t * 7.)) : 0.); O(max(smax(t.y - hk, length(t.xz) - .86 - .03 * ns(t * 7.), .04), -t.y) * .7, 51.);
  beleg(t, SOORT, FASE);
#endif
}
vec3 verf(float id, vec3 p, vec3 n) { float h; vec3 t = (p - V(.24, -.12, .28)) / .92;
  if (id == 93.) { GL = .1; return mix(V(.84, .68, .50), V(.95, .82, .64), fb(p * 4.)); } if (id == 94.) { float a = atan(p.x / 1.36, (p.y + .12) / 1.26); float s = abs(fract(a * 4.8) - .5); h = h1(floor(a * 4.8)); GL = .15; return mix(V(.50, .42, .38), mix(V(.66, .26, .15), V(.82, .42, .26), h * .6 + .4 * fb(p * 8.)), smoothstep(.48, .43, s)); }
  if (id == 95.) { float m = baksteen(vec2(atan(p.x, p.y + .2) * 1.3, p.z), h); return mix(V(.16, .10, .09), mix(V(.36, .16, .10), V(.52, .26, .16), h), m) ; } if (id == 96.) { vec2 g = p.xz * 1.9; g.x += .5 * mod(floor(g.y), 2.); vec2 f = abs(fract(g) - .5); return mix(V(.36, .33, .33), mix(V(.60, .56, .52), V(.76, .71, .64), h3(V(floor(g), 1.)) * .7 + .3 * fb(p * 9.)), smoothstep(.49, .45, max(f.x, f.y))); }
  if (id == 97.) { return mix(V(.20, .10, .07), V(.60, .24, .08), fb(p * 11.)); } if (id == 98.) { float f = fb(p * 2.6) + .35 * (ns(p * 11.) - .5); return mix(V(.10, .26, .12), V(.44, .64, .22), smoothstep(.3, .75, f)); } if (id == 99.) { GL = 0.; DS = 1.; float u = p.y / (.95 * (.35 + .75 * HEET())); return mix(V(2.6, 2.1, .9), V(2., .55, .10), smoothstep(.05, .8, u)); }
  if (id == 50.) return mix(V(.96, .88, .70), pizzakorst(t, n), FASE);
  if (id == 51.) { vec3 k = pizzakaas(t, SOORT); return mix(mix(SOORT == 3 ? V(.46, .13, .06) : (SOORT > 4 && SOORT < 8) || SOORT == 9 || SOORT > 10 ? V(.95, .86, .66) : V(.86, .16, .07), V(.99, .95, .80), smoothstep(.50, .58, ns(V(t.x * 16., 1., t.z * 11.)))), k, FASE); }
  vec3 k = belegverf(id, t, n, SOORT, FASE); if (id == 12. || id == 72. || id == 140.) { GL *= .4; k *= .58; } return k; } // blaadjes: anders bleken ze uit in de zon

//= ketel k=0.72 b=4 h=0.86
// bier brouwen in de studio: een koperen ketel op de bar. SOORT 0 = gerst in warm water, 1 = koken met hop, 2 = helder bier
#ifndef SOORT
#define SOORT 0
#endif
#define KP (p - V(0., .08, .05))
void map(vec3 p) { float w = p.z + 1.75; { float t = abs(fract(p.y * 1.9) - .5); w -= .03 * smoothstep(.49, .44, t); } O(w, 70.); O(p.y + .10, 71.);
  vec3 q = KP; O(cil(q + V(0., .10, 0.), .74, .07, .03), 10.); float r = length(q.xz), y = clamp(q.y, 0., 1.), wijd = 1.02 + .10 * sin(y * 3.1) - .06 * y; O(max(abs(max(r - wijd, -q.y)) - .035, q.y - .74) * .75, 80.); O(ring(q - V(0., .74, 0.), .985, .058), 81.);
  float a = atan(q.z, q.x); float s = 6.28318 / 20., k = mod(a + s * .5, s) - s * .5; O(bol(V(cos(k) * r - 1.09, q.y - .58, sin(k) * r), .034), 81.); vec3 h = q; h.x = abs(h.x); O(max(length(vec2(length((h - V(1.12, .52, 0.)).xz) - .20, h.y - .52)) - .05, 1.06 - h.x), 81.);
  O(cap(q, V(0., .16, 1.02), V(0., .16, 1.30), .06, .06), 81.); O(cil(q - V(0., .28, 1.22), .05, .10, .02), 82.);
  if (p.z < -.5) { vec3 z = p - V(-1.72, .26, -1.12); float zd = smin(ei(z, V(.42, .44, .34)), cil(z - V(0., .40, 0.), .32, .06, .05), .10) - .02 * ns(z * 5.); O(zd * .7, 83.); O(ei(z - V(0., .46, 0.), V(.29, .12, .26)), 84.);
    z = p - V(1.72, .14, -1.12); O((cil(z, .38, .24, .06) - .015 * sin(atan(z.z, z.x) * 18.) * sin(z.y * 26.)) * .7, 85.); for (int i = 0; i < 10; i++) { float f = float(i); vec3 c = z - krans(f, 10., .32) - V(0., .30 + .07 * h1(f), 0.); O(ei(c, V(.10, .13, .10)) * .8, 86.); } }
  q = p - V(0., .60, .05); float R = 1.04;
#if SOORT == 0
  O(max(max(q.y - .02 * ns(p * 5. + FASE * 9.), length(q.xz) - R), -.3 - q.y) * .8, 50.); O(max(max(korrel(q + V(0., .02, 0.) + FASE * .31, .15), q.y - .05), length(q.xz) - .96) * .6, 51.);
#elif SOORT == 1
  O(smin(max(max(q.y - .03 * fb(p * 5. + FASE * 7.), length(q.xz) - R), -.3 - q.y) * .8, bellen(q, 24., 3. + FASE * 6., 1.7), .06), 52.); for (int i = 0; i < 10; i++) { float f = float(i); vec3 c = q - krans(f + .3 + FASE * .12, 10., .76) - V(0., .06, 0.); c.xz *= rot(f * 1.7 + FASE * .5); c.xy *= rot(1.2); O(ei(c, V(.115, .17, .115)) * .8, 60. + f); }
#else
  O(max(max(q.y - .006 * sin(length(q.xz) * 16. - FASE * 3.), length(q.xz) - R), -.3 - q.y) * .8, 53.); O(bellen(q, 9., 11. + FASE * 5., .55), 54.);
#endif
}
vec3 verf(float id, vec3 p, vec3 n) {
  if (id == 70.) { float pl = floor(p.y * 1.9), f = fb(V(p.x * 1.3 + pl * 5., p.y * 12., 2.)); GL = .2; return mix(mix(V(.10, .15, .26), V(.24, .34, .50), f), V(.04, .05, .10), smoothstep(.45, .49, abs(fract(p.y * 1.9) - .5))); }
  if (id == 71.) { GL = .4; float pl = p.z * 1.7; float r = fb(V(p.x * 1.6, 2., p.z * 14. + floor(pl) * 7.)); return mix(mix(V(.40, .18, .08), V(.72, .38, .17), r), V(.18, .07, .04), smoothstep(.46, .49, abs(fract(pl) - .5))); }
  if (id == 80.) { GL = 1.2; RW = 26.; if (length(KP.xz) < 1.0 && p.y > .2) return V(.90, .62, .40); float b = KP.x / 1.12; b += .02 * sin(KP.y * 9.); float g = smoothstep(-.95, -.62, b) * smoothstep(-.28, -.50, b) + .55 * smoothstep(.30, .42, b) * smoothstep(.62, .50, b) + .5 * smoothstep(.86, .95, b); vec3 k = mix(V(.50, .15, .07), V(.86, .36, .17), clamp(n.y * .5 + .5, 0., 1.)); return mix(k, V(1., .74, .52), clamp(g, 0., 1.) * .8); } if (id == 81.) { GL = 1.3; RW = 34.; return V(1., .74, .30); } if (id == 82.) { GL = .6; return V(.70, .16, .12); }
  if (id == 83.) { GL = .05; return mix(V(.60, .44, .24), V(.82, .66, .40), .5 * fb(p * 5.) + .5 * step(.5, fract((p.x + p.y) * 22.)) * step(.5, fract((p.x - p.y) * 22.))); } if (id == 84.) { GL = .3; return mix(V(.80, .60, .26), V(1., .90, .56), ns(p * 26.)); } if (id == 85.) { GL = .2; return mix(V(.48, .27, .11), V(.80, .54, .26), step(0., sin(atan(p.z + 1.12, p.x - 1.72) * 18.) * sin(p.y * 26.))); }
  if (id == 86. || (id > 59.5 && id < 69.9)) { GL = .35; DS = .5; return mix(V(.36, .58, .12), V(.80, .94, .42), step(.42, fract((p.y + p.x * .6) * 11. + .4 * sin(p.z * 26.))) * .7 + .2 * n.y); }
  if (id == 50.) { GL = .9; RW = 40.; DS = .4; return mix(V(.74, .52, .24), V(.95, .82, .54), smoothstep(.3, .7, fb(p * 5. + FASE * 4.))); } if (id == 51.) { GL = .4; DS = .4; return mix(V(.80, .56, .20), V(1., .90, .60), h3(floor(p * 7.))); }
  if (id == 52.) { GL = .9; DS = .5; float f = fb(p * 5. + 2. + FASE * 5.); return mix(V(.80, .46, .10), V(1., .94, .74), smoothstep(.40, .62, f)); } if (id == 53.) { GL = 1.4; RW = 60.; DS = .4; float r = length(p.xz - vec2(0., .05)); return mix(mix(V(.96, .60, .08), V(1., .80, .26), smoothstep(.35, .7, fb(p * V(3., 1., 6.) + FASE))), V(1., .96, .82), smoothstep(.86, .98, r + .10 * ns(p * 8.))); } if (id == 54.) { GL = 1.; DS = .6; return V(1., .97, .84); }
  return gem(id, p, n); }
