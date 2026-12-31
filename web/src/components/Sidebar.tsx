import IllustratedRail from './IllustratedRail';
import Brand from './Brand';
import Printer, { type PrinterHandle } from './Printer';
import { useState, type Ref } from 'react';
import type { Clipboard } from '../types';
import type { PinStyle } from '../pinStyle';
import './Sidebar.css';

interface SidebarProps {
  printer: Ref<PrinterHandle>;
  reduced: boolean;
  onToggleMotion: () => void;
  clipboards: Clipboard[];
  activeId: number | null;
  collapsed: boolean;
  pinStyle: PinStyle;
  onSelectClipboard: (id: number) => void;
  onCreate: () => void;
  onRequestClose?: () => void;
}

function Sidebar({
  printer, reduced, onToggleMotion,
  clipboards,
  activeId,
  collapsed,
  pinStyle,
  onSelectClipboard,
  onCreate,
  onRequestClose,
}: SidebarProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const getTime = (clipboard: Clipboard) =>
    clipboard.latest_item_at ? new Date(clipboard.latest_item_at).getTime() : 0;

  const filtered = clipboards
    .filter((clipboard) =>
      clipboard.name.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return getTime(b) - getTime(a);
    });

  const activeIndex = filtered.findIndex(board => board.id === activeId);
  return (
    <>
      {onRequestClose && (
        <div
          className={`sidebar-backdrop ${collapsed ? '' : 'is-open'}`}
          onClick={onRequestClose}
          role="presentation"
        />
      )}
      <div inert={collapsed} className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <IllustratedRail className="sidebar-inner">
        <div className="rail-brand">
          <Brand />
          <button className="motion-switch" aria-pressed={reduced} onClick={onToggleMotion}>
            {reduced ? '恢复动效' : '减少动效'}
          </button>
        </div>
        <Printer ref={printer} number={activeIndex < 0 ? '–' : String(activeIndex + 1).padStart(2, '0')} />
        <div className="board-index">
          <strong>剪切板</strong>
          <span className="board-count">{String(clipboards.length).padStart(2, '0')}</span>
        </div>
        <div className="search-box">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="search-icon">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            type="text"
            placeholder="搜索剪切板"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="clipboard-list" data-rail-list>
          {activeIndex >= 0 && (
            <div className="board-marker" style={{ transform: `translateY(${activeIndex * 100}%)` }} />
          )}
          {filtered.length === 0 && (
            <div className="sidebar-empty">
              {clipboards.length === 0 ? '还没有剪切板' : '没有匹配的结果'}
            </div>
          )}
          {filtered.map((clipboard, index) => (
            <button
              aria-pressed={activeId === clipboard.id}
              key={clipboard.id}
              className={`clipboard-card ${
                clipboard.pinned ? `pin-${pinStyle}` : ''
              } ${activeId === clipboard.id ? 'active' : ''}`}
              onClick={() => onSelectClipboard(clipboard.id)}
            >
              <span className="board-symbol" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span className="clipboard-info">
                <span className="clipboard-name">
                  {clipboard.name}
                  {clipboard.nsfw && (
                    <span className="nsfw-badge">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                      </svg>
                    </span>
                  )}
                </span>
                <span className="clipboard-meta">
                  <span className="clipboard-time" title={clipboard.latest_item_at ? new Date(clipboard.latest_item_at).toLocaleString() : undefined}>
                    {clipboard.latest_item_at
                      ? new Date(clipboard.latest_item_at).toLocaleTimeString('zh-CN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '暂无内容'}
                  </span>
                  <span className="clipboard-preview">
                    {clipboard.item_count ?? 0} 条
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="add-clipboard-section">
          <button className="add-button" onClick={onCreate}>
            <span className="add-button-label">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="add-button-plus">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              新建剪切板
            </span>
          </button>
        </div>
        </IllustratedRail>
      </div>
    </>
  );
}

export default Sidebar;
