// Het denken gebeurt op de achtergrond, zodat het beeld niet hapert
import { kiesZet } from './schaakrobot.js';
self.onmessage = ({ data: { id, zetten, P } }) => self.postMessage({ id, r: kiesZet(zetten, P) });
