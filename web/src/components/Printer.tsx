import { prefersReducedMotion } from '../motion';
import { useId, useRef, useImperativeHandle, type Ref } from 'react';
import './Printer.css';

export interface PrinterHandle {
  pulse: () => void;
  print: () => void;
}

export default function Printer({ number = '01', ref }: { number?: string, ref?: Ref<PrinterHandle> }) {
  const uid = useId();
  const stage = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => {
    function play(selector: string, frames: Keyframe[], duration = 520) {
      if (prefersReducedMotion()) return;
      const part = stage.current?.querySelector(selector);
      part?.getAnimations().forEach(animation => animation.cancel());
      part?.animate(frames, { duration, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    return {
      pulse: () => play('.wave', [{ transform: 'scaleY(1.65)' }, { transform: 'none' }], 180),
      print: () => {
        play('.belt', [{ transform: 'translateY(0)' }, { transform: 'translateY(-80px)' }]);
        play('.spindle', [{ transform: 'rotate(0)' }, { transform: 'rotate(-180deg)' }]);
        play('.light', [{ fill: 'white' }, { fill: '#ffea00' }]);
      },
    };
  }, []);
  return (
    <div ref={stage} className="printer-stage" aria-hidden="true">
      <strong>{ref ? 'LOG' : 'CLIP'}</strong>
    <svg className="printer" viewBox="0 0 340 256" aria-hidden="true">
        <defs>
          <linearGradient id={uid + 'face'} x2=".2" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#c6cbd1"/></linearGradient>
          <linearGradient id={uid + 'steel'} x2=".2" y2="1"><stop stopColor="#969fa6"/><stop offset=".5" stopColor="#383f47"/><stop offset="1" stopColor="#14191f"/></linearGradient>
          <linearGradient id={uid + 'roll'} x2=".5" y2="1"><stop stopColor="#c0c6c9"/><stop offset=".3" stopColor="#fff"/><stop offset=".8" stopColor="#f9faf7"/><stop offset="1" stopColor="#aeb5bb"/></linearGradient>
          <pattern id={uid + 'code'} width="9" height="12" patternUnits="userSpaceOnUse"><path d="M0 0v12m3 0V0m2 0v12M8 0v12" stroke="#181c20" strokeWidth="1.4"/></pattern>
        </defs>
        <g transform="translate(32 100) skewY(12)">
          <path d="M1 53L221 53V105L1 105Z" fill="#14191e"/>
          <path d="M221 105L288 49V-8L221 55Z" fill="#252b31"/>
          <path d="M5 48L70 -8H286L219 49Z" fill="#5e6870"/>
          <rect x="3" y="41" width="218" height="54" fill={`url(#${uid}face)`} rx="4"/>
          <path d="M221 43L286 -10V39L221 95Z" fill="#858f99"/>
          <path d="M3 44L70 -13H286L221 44Z" fill="#eff1f2"/>
          <path d="M12 35L68 -9H269L215 35Z" fill="#191c21"/>
          <path d="M17 33L64 -6H267L217 33Z" fill={`url(#${uid}steel)`}/>
          <rect x="12" y="52" width="198" height="36" fill="#20272d" rx="4"/>
          <rect x="16" y="55" width="134" height="30" fill="#0e1417" rx="3"/>
          <text x="22" y="77" fill="#ffe600" fontSize="18" fontWeight="750">CN</text>
          <path className="wave" d="M56 71H68l7 -5 10 12 9 -16 11 10h36" stroke="#f9e300" strokeWidth="2" fill="none"/>
          <circle cx="185" cy="70" r="15" fill="#070a0e"/><circle className="light" cx="185" cy="68" r="12" fill="#ffdf00"/>
          <path d="M179 68h12m-6 -6v12" stroke="#171b1f" strokeWidth="2.6"/>
          <path d="M229 46L277 6V32L229 72Z" fill="#22282f"/>
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${233 + i * 5} ${47 - i * 4.2}v17`} stroke="#626c76" strokeWidth="2"/>
          ))}
          <path d="M6 99H213" stroke="#67727b" strokeWidth="2"/>
          <path d="M22 25V-40L70 -67H243V-6L208 25Z" fill="#282e36"/>
          <path d="M44 16L82 -45H264L228 12Z" fill="#11171e"/>
          <path id={uid + 'sheet'} d="M44 10Q48 -8 45 -48Q41 -95 80 -95H249Q271 -92 269 -70Q267 -51 226 -49V10Z" fill={`url(#${uid}roll)`}/>
          <ellipse cx="252" cy="-71" rx="23" ry="25" fill="#a8b0b6"/><ellipse cx="254" cy="-72" rx="18" ry="22" fill="#1b2229"/>
          <ellipse cx="257" cy="-73" rx="10" ry="13" fill="#ffdf00"/>
          <clipPath id={uid + 'window'}><use href={`#${uid}sheet`}/></clipPath>
          <g clipPath={`url(#${uid}window)`}><g className="belt">
            {[0, 80].map(y => (
              <g key={y} transform={`translate(0 ${y})`}>
                <path d="M66 -31H211M66 -22H182M66 -13H203" stroke="#a1a9ad" strokeWidth="2"/>
                <text x="63" y="-46" fill="#171d22" fontSize="20" fontWeight="800">CLIP</text>
                <rect x="120" y="-60" width="55" height="14" fill={`url(#${uid}code)`}/>
                <rect x="184" y="-63" width="32" height="20" fill="#ffde00"/><text x="191" y="-48" fontSize="15" fontWeight="800">{number}</text>
              </g>
            ))}
          </g></g>
          <path className="spindle" d="M257 -83V-63" stroke="#252b31" strokeWidth="3"/>
          <path d="M19 20V-18L28 -26H45V21M224 20V-22L245 -39H262V-8Z" fill={`url(#${uid}steel)`} stroke="#14191d" strokeWidth="3"/>
          <rect x="23" y="5" width="217" height="17" fill="#10151a" rx="6"/><rect x="28" y="7" width="205" height="9" rx="4" fill={`url(#${uid}steel)`}/>
          <rect x="31" y="4" width="14" height="18" fill="#ffde00"/><rect x="214" y="4" width="14" height="18" fill="#ffde00"/>
        </g>
      </svg>
    </div>
  );
}
