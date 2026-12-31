import { useState, type ReactNode, type WheelEvent } from 'react';
import './IllustratedRail.css';

interface IllustratedRailProps {
  className: string;
  children: ReactNode;
}

export default function IllustratedRail({ className, children }: IllustratedRailProps) {
  const [folded, setFolded] = useState(false);

  function handleWheel(event: WheelEvent<HTMLElement>) {
    if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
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
