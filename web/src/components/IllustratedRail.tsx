import { useRef, useState, type ReactNode, type WheelEvent } from 'react';
import './IllustratedRail.css';

interface IllustratedRailProps {
  className: string;
  children: ReactNode;
}

export default function IllustratedRail({ className, children }: IllustratedRailProps) {
  const [folded, setFolded] = useState(false);

  const wheel = useRef({ time: 0, distance: 0 });

  function handleWheel(event: WheelEvent<HTMLElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.buttons ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    // 同方向的连续触控板输入合并计算，换向或停顿后重新累计。
    const { deltaMode, deltaY, timeStamp } = event;
    const gesture = wheel.current;
    if (timeStamp - gesture.time > 190 || gesture.distance * deltaY < 0) gesture.distance = 0;
    gesture.time = timeStamp;
    gesture.distance += deltaY * (deltaMode === 1 ? 32 : deltaMode === 2 ? window.innerHeight : 1);
    if (Math.abs(gesture.distance) < 32) return;
    gesture.distance = 0;

    const rail = event.currentTarget;
    if (event.deltaY > 0) {
      setFolded(true);
    } else if (folded) {
      // 列表独立滚动。先让它回到顶部，避免展开插图把正在浏览的行挤走。
      const list = rail.querySelector<HTMLElement>('[data-rail-list]');
      if (rail.scrollTop <= 0 && (!list || list.scrollTop <= 0)) setFolded(false);
    }
  }

  return (
    <aside className={`paper-rail ${className}`} data-folded={folded} onWheel={handleWheel}>
      {children}
    </aside>
  );
}
