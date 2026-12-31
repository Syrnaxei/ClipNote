// 各页面使用独立的内存示例，不发请求，不读取系统剪贴板。
const screens = {
  access: ['连接', '密钥为固定样例，可切换显示或直接进入工作区。'],
  home: ['工作区', '侧栏向下滚动收起插图，向上滚动恢复。悬停条目可试用插件、编辑和转移。'],
  board: ['剪切板信息', '可预览名称、UUID 和模糊开关。'],
  edit: ['编辑条目', '编辑后可返回工作区查看结果。'],
  move: ['转移', '选择目标后，切换到相应剪切板查看结果。'],
  process: ['插件预览', '预览合并多行的示例效果，应用后可撤销。'],
  plugins: ['插件管理', '模拟导入和启用，不运行插件代码。'],
  settings: ['设置', '切换设置分区，尝试调整条目操作顺序。'],
  mobile: ['移动端', '三个手机画面可分别试用。'],
};

function showScreen(id) {
  const [title, note] = screens[id];
  const nav = document.querySelector('nav');
  nav.innerHTML = '<a href="#5" class="group">← 布局对比</a>' +
    Object.entries(screens).map(([key,[name]]) =>
      `<a href="#${key}" class="${key === id ? 'active' : ''}">${name}</a>`).join('');
  main.className = '';
  main.onclick = null;
  document.querySelector('footer').textContent = note + '　演示数据，切换预览页面后重置。';
  if (id === 'access') {
    main.innerHTML = `<aside class="rail gate paper col">${logo}${display('CLIP')}
      <div class="row index"><i class="signal"></i>剪记　/　跨设备文本同步</div></aside>
      <section class="connect col">
        <div class="meta row"><i class="signal"></i> DEVICE ACCESS</div>
        <h1>连接剪切板</h1><p>输入服务端的 API Key，访问你的剪切板。</p>
        <label>API Key</label><div class="key row"><span>••••••••••••</span>
          <button class="tool sq" aria-label="显示示例密钥">${icon('hide')}</button></div>
        <a class="action row" href="#home">进入剪记 ${icon('move')}</a>
        <small>演示模式使用示例密钥，无需输入真实密钥。</small>
      </section>`;
    const key = main.querySelector('.key span');
    main.querySelector('.key button').onclick = () => {
      key.textContent = key.textContent.includes('•') ? 'DEMO-ONLY' : '••••••••••••';
    };
  } else if (['settings','plugins','mobile'].includes(id)) {
    const frame = document.createElement('iframe');
    frame.title = title;
    frame.src = '纸带随记/' + id + '.html';
    main.replaceChildren(frame);
  } else {
    main.classList.add('motion');
    main.innerHTML = demo();
    preview(id);
  }
  resize();
}

function workspacePanels(id, { state, rows, boards, select, current, notify }) {
  const { names, marked } = state;
  const ids = list.map((_,i) => '017fd730-e60b-4f84-bbab-42f575018b2' + i);
  const find = selector => main.querySelector(selector);

  function panel(label, title, content, action, submit, wide = false) {
    const layer = document.createElement('div');
    layer.className = 'veil';
    layer.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${title}" class="panel ${wide?'compare':''}">
      <header class="row paper"><div><div class="meta row"><i class="signal"></i>${label}</div><h2>${title}</h2></div>
        <button class="end close tool sq" aria-label="关闭">${icon('close')}</button></header>
      <div class="inside">${content}</div>
      <div class="sheet-actions row"><button class="tool cancel">取消</button><button class="action apply">${action}</button></div>
    </section>`;
    const previous = document.activeElement;
    const background = [...main.children];
    background.forEach(el => { el.inert = true; });
    main.append(layer);
    function close() {
      layer.remove();
      background.forEach(el => { el.inert = false; });
      previous?.focus({preventScroll:true});
    }
    layer.onkeydown = e => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab') return;
      const controls = layer.querySelectorAll('button:enabled,input,textarea');
      const first = controls[0];
      const last = controls[controls.length-1];
      if (e.shiftKey && e.target === first || !e.shiftKey && e.target === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    layer.onclick = e => { if (e.target === layer) close(); };
    find('.close').onclick = find('.cancel').onclick = close;
    find('.apply').onclick = () => { if (submit() !== false) close(); };
    find('.close').focus({preventScroll:true});
  }
  function info() {
    const i = current();
    panel('BOARD INFO　/　0'+(i+1), '剪切板信息',`
      <label>剪切板名称<input maxlength="255" class="name"></label>
      <div class="row"><div><b>模糊显示内容　NSFW</b><br><small>开启后，条目正文默认模糊显示</small></div>
        <button class="switch end" role="switch" aria-label="模糊显示内容" aria-checked="${marked[i]}"></button></div>
      <hr style="border:0;border-top:1px solid #d5d8da;margin:24px 0">
      <label>剪切板 UUID <button class="simulate" style="float:right;padding:1px 8px;font-size:13px">复制</button>
        <input class="uuid" spellcheck="false">
        <span class="warning">修改后，使用旧 UUID 的脚本和快捷指令将失效。</span></label>
      <small>创建时间　2026/12/18　09:24</small>`,'保存更改',() => {
        names[i] = find('.name').value.trim();
        ids[i] = find('.uuid').value;
        marked[i] = find('.switch').getAttribute('aria-checked') === 'true';
        boards[i].querySelector('.board-name').textContent = names[i];
        select(i);
        notify('已保存示例更改');
      });
    find('.name').value = names[i];
    find('.uuid').value = ids[i];
    find('.switch').onclick = e => {
      const sw = e.currentTarget;
      sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') !== 'true');
    };
    find('.simulate').onclick = e => { e.target.textContent = '已模拟复制'; };
    find('.inside').oninput = () => {
      find('.apply').disabled = !find('.name').value.trim() || !find('.uuid').value.trim();
    };
  }
  function item(kind,index) {
    const source = current();
    const values = rows[source];
    const row = values[index];
    const original = row[2];
    const tag = 'ITEM　/　' + String(index+1).padStart(2,'0');
    const refresh = () => select(source);
    if (kind === 'edit') {
      panel(tag,'编辑条目',`<label>正文<textarea></textarea></label>
        <div class="row"><small>${row[0]}　/　${row[1]}</small><small class="end length"></small></div>`,
      '保存',() => {
        row[2] = find('.inside textarea').value;
        refresh();
        notify('已更新条目');
      });
      const text = find('.inside textarea');
      text.value = original;
      text.oninput = () => {
        find('.length').textContent = Array.from(text.value).length + ' 字符';
        find('.apply').disabled = !text.value.trim();
      };
      text.oninput();
    }
    if (kind === 'move') {
      let target = (source + 1) % rows.length;
      panel(tag,'转移到其他剪切板',`<p class="preview-text"></p>
        ${names.map((_,i) => i===source?'':`<button class="row choice" data-index="${i}" aria-pressed="${i===target}">
          ${icon('board')}<b></b><small class="end">${rows[i].length} 条</small></button>`).join('')}`,
      '确认转移',() => {
        rows[target].push(...values.splice(index,1));
        refresh();
        notify('已转移到「'+names[target]+'」');
      });
      find('.preview-text').textContent = original;
      const choices = main.querySelectorAll('.choice');
      choices.forEach(option => {
        option.querySelector('b').textContent = names[option.dataset.index];
        option.onclick = () => {
          target = Number(option.dataset.index);
          choices.forEach(el => el.setAttribute('aria-pressed',el===option));
        };
      });
    }
    if (kind === 'process') {
      const merged = original.replace(/\n+/g,' ');
      panel('TEXT TRANSFORM　/　'+tag, '合并多行',`<div class="diff">
        <section><div class="meta row">原文　/　BEFORE</div><p></p></section>
        <section><div class="meta row">处理结果　/　AFTER</div><p></p></section>
      </div><div style="margin-top:16px">${original===merged?'处理结果与原文相同':'应用后将替换原文，可在提示中撤销。'}</div>`,
      '应用结果',() => {
        row[2] = merged;
        refresh();
        find('.revert')?.remove();
        const undo = document.createElement('div');
        undo.className = 'revert row';
        undo.innerHTML = '已应用「合并多行」<button>撤销</button>';
        main.append(undo);
        undo.querySelector('button').onclick = () => {
          row[2] = original;
          if (current()===source) refresh();
          undo.remove();
        };
        setTimeout(() => undo.remove(),6000);
      },true);
      main.querySelectorAll('.diff p').forEach((el,i) => { el.textContent = i ? merged : original; });
      find('.apply').disabled = original===merged;
    }
  }
  function link(el, label, fn) {
    el.title = label;
    el.classList.add('route');
    el.tabIndex = 0;
    el.setAttribute('role','button');
    el.onclick = e => { e.stopPropagation(); fn(); };
    el.onkeydown = e => { if (e.key==='Enter' || e.key===' ') { e.preventDefault(); el.click(); } };
  }
  link(find('.heading .bar .tool:nth-last-child(2)'),'剪切板信息',info);
  link(find('.desk .row .tool'),'插件管理',() => { location.hash = 'plugins'; });
  link(find('.desk .row .tool:last-child'),'设置',() => { location.hash = 'settings'; });
  const actions = ['process','edit','move'];
  state.attach = (el,index) => {
    el.querySelectorAll('.bar .tool').forEach((button,i) => {
      if (i < 3) link(button,['应用插件','编辑','转移'][i],() => item(actions[i],index));
    });
  };
  main.querySelectorAll('.entry').forEach(state.attach);
  if (id === 'board') info();
  if (actions.includes(id)) item(id,2);
}
