#version 300 es
// Gedeelde bouwstenen: afstandsfuncties, ruis, licht. Een gerecht levert map() en verf().
precision highp float; precision highp int;
out vec4 uit; uniform vec2 R, OFF; uniform vec3 CAM; // CAM = kanteling, breedte van het beeld, hoogte van het midden
uniform float FASE;
#define PI 3.14159265
vec2 M; // afstand, materiaal
void O(float d, float id) { if (d < M.x) M = vec2(d, id); }
float h1(float n) { return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fb(vec3 p) { return ns(p) * .55 + ns(p * 2.1 + 7.) * .3 + ns(p * 4.3 + 13.) * .15; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float bol(vec3 p, float r) { return length(p) - r; }
float ei(vec3 p, vec3 r) { float k = length(p / r); return k * (k - 1.) / max(length(p / (r * r)), 1e-4); } // ellipsoide
float doos(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float cil(vec3 p, float r, float h, float k) { vec2 d = vec2(length(p.xz) - r, abs(p.y) - h) + k; return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - k; }
float cap(vec3 p, vec3 a, vec3 b, float r, float s) { vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(r, s, h); }
float ring(vec3 p, float r, float t) { return length(vec2(length(p.xz) - r, p.y)) - t; }
// bord en kom: de binnenkant van een schaal
float schaal(vec3 p, float r, float h, float t) { float l = length(p.xz), y = h * smoothstep(r * .55, r, l) + h * .15 * smoothstep(r * .85, r, l); return max(abs(p.y - y) - t, l - r) * .6; }
float kom(vec3 p, float r, float t) { float d = abs(length(p) - r) - t; return max(d, p.y); } // halve bol, rand op y = 0
vec3 krans(float i, float n, float r) { float a = i * 2.39996, q = r * sqrt((i + .5) / n); return vec3(cos(a) * q, 0., sin(a) * q); } // zonnebloemverdeling
// blaadje: plat, gewelfd ovaal langs x
float blad(vec3 p, float l, float w, float bol_) { p.y -= bol_ * (1. - p.x * p.x / (l * l)) - abs(p.z) * .35; float e = length(p.xz / vec2(l, w)) - 1.; return max(e * min(l, w), abs(p.y) - .012) * .6; }
#define V vec3
// verf: kleur (lineair ongeveer sRGB), glans in GL, ruwheid in RW, doorschijnend in DS
float GL, RW, DS;
//@GERECHT
vec2 kaart(vec3 p) { M = vec2(1e5, 0.); map(p); return M; }
vec3 normaal(vec3 p) { vec2 e = vec2(.0018, -.0018); return normalize(e.xyy * kaart(p + e.xyy).x + e.yyx * kaart(p + e.yyx).x + e.yxy * kaart(p + e.yxy).x + e.xxx * kaart(p + e.xxx).x); }
#ifndef ZON
#define ZON normalize(V(-.62, .95, .42))
#endif
#ifndef LICHT
#define LICHT V(1.18, 1.1, .96)
#endif
#ifndef HEMEL
#define HEMEL V(.44, .47, .58)
#endif
#ifndef VER
#define VER 9.
#endif
vec4 schot(vec2 px) {
  vec2 uv = (px - .5 * R) / R.x * CAM.y; float a = CAM.x; vec3 f = V(0., -sin(a), -cos(a)), u = V(0., cos(a), -sin(a)), ro = V(uv.x, CAM.z, 0.) + u * uv.y - f * 4.5, rd = f;
#ifdef KIJK
  KIJK
#endif
  float t = 0.; bool raak = false; vec2 q; for (int i = 0; i < 170; i++) { q = kaart(ro + rd * t); if (q.x < .0012) { raak = true; break; } t += q.x * .8; if (t > VER) break; }
  if (!raak) {
#ifdef LUCHT
    return vec4(LUCHT, 1.);
#endif
    return vec4(0.);
  }
  vec3 p = ro + rd * t; float id = q.y; vec3 n = normaal(p); GL = .25; RW = 24.; DS = 0.; vec3 k = verf(id, p, n);
  vec3 l = ZON; float s = 1., d = .03; for (int i = 0; i < 26; i++) { float h = kaart(p + n * .01 + l * d).x; s = min(s, 9. * h / d); d += clamp(h, .02, .14); if (s < .01 || d > 2.2) break; } s = clamp(s, 0., 1.);
  float ao = 1., w = 1.; for (int i = 1; i < 5; i++) { float h = .055 * float(i); ao -= w * max(0., h - kaart(p + n * h).x) * 2.2; w *= .72; } ao = clamp(ao, .12, 1.);
  float nl = max(0., dot(n, l)), wr = max(0., (dot(n, l) + .45) / 1.45); vec3 c = k * (LICHT * mix(nl, wr, DS) * mix(s, 1., DS * .35) + HEMEL * (.55 + .45 * n.y) * ao + V(.2, .13, .08) * max(0., -n.y * .5 + .5) * ao);
#ifdef GLOED
  c += k * GLOED(p, n) * ao;
#endif
  vec3 h = normalize(l - rd); c += LICHT * GL * pow(max(0., dot(n, h)), RW) * s; c += V(.5, .56, .66) * pow(1. - max(0., dot(n, -rd)), 4.) * GL * .55 * ao;
  return vec4(c * mix(V(1.), V(1.04, .97, .98), 1. - s), 1.);
}
void main() { vec4 c = schot(gl_FragCoord.xy + OFF); uit = vec4(pow(clamp(c.rgb, 0., 1.), V(.88)), c.a); }
