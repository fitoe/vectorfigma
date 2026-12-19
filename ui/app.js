(function () {
  'use strict';

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  // Pure-browser mirror of `vectorfilm_plugin_editor::figma_core::FigmaSession`
  // Auto-connects to Rust `/api/rpc` when running desktop `vectorfigma.exe`, or runs 100% online on GitHub Pages!
  function createLocalFigmaSession() {
    let seq = 10;
    const seedNodes = {
      frame_1: { id: 'frame_1', name: 'iPhone 16 — Home', node_type: 'frame', parent_id: null, children: ['txt_1', 'card_1', 'btn_comp'], x: 80, y: 70, w: 340, h: 560, rotation: 0, radius: 28, fill: '#ffffff', stroke: null, stroke_width: 0, opacity: 1, shadow: true, visible: true, locked: false, clips_content: true, text: null, font_size: 16, font_weight: 600, auto_layout: { mode: 'vertical', gap: 16, pad_x: 24, pad_y: 28, align: 'start' }, component_id: null, prototype: null },
      txt_1: { id: 'txt_1', name: 'Heading', node_type: 'text', parent_id: 'frame_1', children: [], x: 24, y: 28, w: 292, h: 34, rotation: 0, radius: 0, fill: '#0f172a', stroke: null, stroke_width: 0, opacity: 1, shadow: false, visible: true, locked: false, clips_content: false, text: 'VectorFigma UI', font_size: 26, font_weight: 800, auto_layout: { mode: 'none', gap: 12, pad_x: 16, pad_y: 16, align: 'start' }, component_id: null, prototype: null },
      card_1: { id: 'card_1', name: 'Hero Card', node_type: 'rect', parent_id: 'frame_1', children: [], x: 24, y: 78, w: 292, h: 156, rotation: 0, radius: 16, fill: '#eff6ff', stroke: '#bfdbfe', stroke_width: 1.5, opacity: 1, shadow: false, visible: true, locked: false, clips_content: false, text: null, font_size: 16, font_weight: 600, auto_layout: { mode: 'none', gap: 12, pad_x: 16, pad_y: 16, align: 'start' }, component_id: null, prototype: null },
      btn_comp: { id: 'btn_comp', name: 'Primary Button', node_type: 'component', parent_id: 'frame_1', children: [], x: 24, y: 250, w: 292, h: 48, rotation: 0, radius: 12, fill: '#0d99ff', stroke: null, stroke_width: 0, opacity: 1, shadow: false, visible: true, locked: false, clips_content: false, text: 'Get Started →', font_size: 15, font_weight: 700, auto_layout: { mode: 'none', gap: 12, pad_x: 16, pad_y: 16, align: 'start' }, component_id: null, prototype: { target_frame_id: 'frame_2', trigger: 'on_click', animation: 'slide_left' } },
      frame_2: { id: 'frame_2', name: 'iPhone 16 — Details', node_type: 'frame', parent_id: null, children: ['txt_2', 'btn_inst'], x: 500, y: 70, w: 340, h: 560, rotation: 0, radius: 28, fill: '#0f172a', stroke: null, stroke_width: 0, opacity: 1, shadow: true, visible: true, locked: false, clips_content: true, text: null, font_size: 16, font_weight: 600, auto_layout: { mode: 'vertical', gap: 18, pad_x: 24, pad_y: 28, align: 'start' }, component_id: null, prototype: null },
      txt_2: { id: 'txt_2', name: 'Detail Title', node_type: 'text', parent_id: 'frame_2', children: [], x: 24, y: 28, w: 292, h: 34, rotation: 0, radius: 0, fill: '#f8fafc', stroke: null, stroke_width: 0, opacity: 1, shadow: false, visible: true, locked: false, clips_content: false, text: 'Prototype Screen 2', font_size: 22, font_weight: 700, auto_layout: { mode: 'none', gap: 12, pad_x: 16, pad_y: 16, align: 'start' }, component_id: null, prototype: null },
      btn_inst: { id: 'btn_inst', name: 'Primary Button (Instance)', node_type: 'instance', parent_id: 'frame_2', children: [], x: 24, y: 80, w: 292, h: 48, rotation: 0, radius: 12, fill: '#0d99ff', stroke: null, stroke_width: 0, opacity: 1, shadow: false, visible: true, locked: false, clips_content: false, text: '← Back Home', font_size: 15, font_weight: 700, auto_layout: { mode: 'none', gap: 12, pad_x: 16, pad_y: 16, align: 'start' }, component_id: 'btn_comp', prototype: { target_frame_id: 'frame_1', trigger: 'on_click', animation: 'dissolve' } }
    };
    let pages = [{ id: 'page_1', name: 'Page 1', nodes: seedNodes, root_ids: ['frame_1', 'frame_2'], comments: [{ id: 'cmt_1', author: 'Designer', x: 435, y: 295, text: 'Click ▶ Present to test prototype links!', resolved: false }] }];
    let activePage = 0, selection = ['btn_comp'], undo = [], redo = [];

    const pg = () => pages[activePage];
    const pushUndo = () => { undo.push(clone(pg())); if (undo.length > 80) undo.shift(); redo = []; };

    function runAutoLayouts() {
      const p = pg();
      for (const id of Object.keys(p.nodes)) {
        const f = p.nodes[id];
        if (!f || !f.auto_layout || f.auto_layout.mode === 'none' || !f.children.length) continue;
        const al = f.auto_layout;
        let cx = al.pad_x, cy = al.pad_y;
        for (const cid of f.children) {
          const ch = p.nodes[cid]; if (!ch || !ch.visible) continue;
          if (al.mode === 'vertical') { ch.x = al.pad_x; ch.y = cy; cy += ch.h + al.gap; }
          else { ch.x = cx; ch.y = al.pad_y; cx += ch.w + al.gap; }
        }
      }
    }

    function syncInstances(compId) {
      const p = pg(), comp = p.nodes[compId];
      if (!comp || comp.node_type !== 'component') return;
      for (const n of Object.values(p.nodes)) {
        if (n.node_type === 'instance' && n.component_id === compId) {
          n.fill = comp.fill; n.stroke = comp.stroke; n.stroke_width = comp.stroke_width;
          n.radius = comp.radius; n.shadow = comp.shadow; n.font_size = comp.font_size;
        }
      }
    }

    function genDev(id) {
      const n = pg().nodes[id];
      if (!n) return { css: '/* Select any layer to inspect CSS */', tailwind: '' };
      let css = `/* ${n.name} (${n.node_type}) */\nwidth: ${Math.round(n.w)}px;\nheight: ${Math.round(n.h)}px;\n`;
      const tw = [`w-[${Math.round(n.w)}px]`, `h-[${Math.round(n.h)}px]`];
      if (n.radius > 0) { css += `border-radius: ${Math.round(n.radius)}px;\n`; tw.push(`rounded-[${Math.round(n.radius)}px]`); }
      if (n.fill) {
        if (n.node_type === 'text') { css += `color: ${n.fill};\nfont-size: ${Math.round(n.font_size)}px;\n`; tw.push(`text-[${n.fill}] text-[${Math.round(n.font_size)}px]`); }
        else { css += `background: ${n.fill};\n`; tw.push(`bg-[${n.fill}]`); }
      }
      if (n.auto_layout && n.auto_layout.mode !== 'none') {
        const dir = n.auto_layout.mode === 'horizontal' ? 'row' : 'column';
        css += `display: flex;\nflex-direction: ${dir};\ngap: ${Math.round(n.auto_layout.gap)}px;\npadding: ${Math.round(n.auto_layout.pad_y)}px ${Math.round(n.auto_layout.pad_x)}px;\n`;
        tw.push(`flex ${dir === 'row' ? 'flex-row' : 'flex-col'} gap-[${Math.round(n.auto_layout.gap)}px]`);
      }
      if (n.shadow) { css += 'box-shadow: 0 12px 32px rgba(0,0,0,0.22);\n'; tw.push('shadow-xl'); }
      return { css, tailwind: tw.join(' ') };
    }

    function snapshot() {
      const p = pg();
      return {
        title: 'VectorFigma — Mobile UI Kit', active_page: activePage,
        pages: pages.map((x, i) => ({ index: i, id: x.id, name: x.name })),
        root_ids: p.root_ids, nodes: p.nodes, comments: p.comments, selection,
        dev_code: selection.length ? genDev(selection[0]) : genDev(null),
        can_undo: undo.length > 0, can_redo: redo.length > 0
      };
    }

    runAutoLayouts();
    return function dispatch(method, params = {}) {
      const p = pg();
      if (method === 'get_state') return snapshot();
      if (method === 'undo') { if (undo.length) { redo.push(clone(p)); pages[activePage] = undo.pop(); selection = []; } return snapshot(); }
      if (method === 'redo') { if (redo.length) { undo.push(clone(p)); pages[activePage] = redo.pop(); selection = []; } return snapshot(); }
      if (method === 'select') { selection = Array.isArray(params.ids) ? params.ids : []; return snapshot(); }
      if (method === 'add_node') {
        pushUndo();
        const nt = params.node_type || 'rect', id = `${nt}_${seq++}`;
        const n = {
          id, name: `${nt.toUpperCase()} ${seq - 1}`, node_type: nt, parent_id: params.parent_id || null, children: [],
          x: params.x || 100, y: params.y || 100, w: Math.max(8, params.w || 140), h: Math.max(8, params.h || 90),
          rotation: 0, radius: nt === 'frame' ? 16 : 8, fill: nt === 'frame' ? '#ffffff' : nt === 'text' ? '#111827' : '#0d99ff',
          stroke: null, stroke_width: 0, opacity: 1, shadow: nt === 'frame', visible: true, locked: false,
          clips_content: nt === 'frame', text: nt === 'text' ? (params.text || 'Design Text') : null, font_size: 20, font_weight: 700,
          auto_layout: { mode: 'none', gap: 12, pad_x: 16, pad_y: 16, align: 'start' }, component_id: null, prototype: null
        };
        p.nodes[id] = n;
        if (n.parent_id && p.nodes[n.parent_id]) p.nodes[n.parent_id].children.push(id); else p.root_ids.push(id);
        selection = [id]; runAutoLayouts(); return snapshot();
      }
      if (method === 'update_node') {
        pushUndo(); const n = p.nodes[params.id];
        if (n) {
          ['x', 'y', 'w', 'h', 'radius', 'opacity', 'stroke_width', 'font_size'].forEach((k) => { if (params[k] != null) n[k] = Number(params[k]); });
          ['shadow', 'visible', 'locked'].forEach((k) => { if (params[k] != null) n[k] = !!params[k]; });
          if (params.fill != null) n.fill = params.fill === 'none' ? null : params.fill;
          if (params.stroke != null) n.stroke = params.stroke === 'none' ? null : params.stroke;
          if (params.text != null) n.text = params.text;
          if (params.al_mode != null) n.auto_layout.mode = params.al_mode;
          if (params.al_gap != null) n.auto_layout.gap = Number(params.al_gap);
          if (params.al_pad_x != null) n.auto_layout.pad_x = Number(params.al_pad_x);
          if (params.al_pad_y != null) n.auto_layout.pad_y = Number(params.al_pad_y);
          if (n.node_type === 'component') syncInstances(n.id);
        }
        runAutoLayouts(); return snapshot();
      }
      if (method === 'create_component' && selection.length) {
        pushUndo(); const n = p.nodes[selection[0]]; if (n) n.node_type = 'component'; return snapshot();
      }
      if (method === 'create_instance') {
        pushUndo(); const cid = params.component_id || selection[0], comp = p.nodes[cid];
        if (comp) {
          const nid = `inst_${seq++}`, inst = clone(comp);
          inst.id = nid; inst.name = `${comp.name} (Instance)`; inst.node_type = 'instance'; inst.component_id = cid;
          inst.x += 24; inst.y += 24;
          p.nodes[nid] = inst;
          if (inst.parent_id && p.nodes[inst.parent_id]) p.nodes[inst.parent_id].children.push(nid); else p.root_ids.push(nid);
          selection = [nid]; runAutoLayouts();
        }
        return snapshot();
      }
      if (method === 'set_prototype' && selection.length) {
        pushUndo(); const n = p.nodes[selection[0]];
        if (n) n.prototype = params.target_frame_id ? { target_frame_id: params.target_frame_id, trigger: 'on_click', animation: params.animation || 'dissolve' } : null;
        return snapshot();
      }
      if (method === 'add_comment') {
        pushUndo(); p.comments.push({ id: `cmt_${seq++}`, author: 'You', x: params.x || 200, y: params.y || 200, text: params.text || 'Comment', resolved: false });
        return snapshot();
      }
      if (method === 'delete_selected') {
        pushUndo();
        for (const id of selection) {
          const n = p.nodes[id]; if (n && n.parent_id && p.nodes[n.parent_id]) p.nodes[n.parent_id].children = p.nodes[n.parent_id].children.filter((c) => c !== id);
          delete p.nodes[id];
        }
        p.root_ids = p.root_ids.filter((r) => !selection.includes(r));
        selection = []; runAutoLayouts(); return snapshot();
      }
      if (method === 'add_page') { pages.push({ id: `page_${pages.length + 1}`, name: `Page ${pages.length + 1}`, nodes: {}, root_ids: [], comments: [] }); activePage = pages.length - 1; selection = []; return snapshot(); }
      if (method === 'switch_page') { if (params.index >= 0 && params.index < pages.length) { activePage = params.index; selection = []; } return snapshot(); }
      if (method === 'export_figma_json') return { name: 'VectorFigma', pages };
      return snapshot();
    };
  }

  let useBackend = false;
  const localDispatch = createLocalFigmaSession();
  async function rpc(method, params = {}) {
    if (useBackend) {
      const r = await fetch('/api/rpc', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method, params }) });
      const d = await r.json();
      if (!d.ok) throw new Error(d.error || 'RPC failed');
      return d.result;
    }
    return localDispatch(method, params);
  }

  // ===== Figma UI3 Controller =====
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  const pageList = document.getElementById('pageList');
  const leftTree = document.getElementById('leftTree');
  const inspBody = document.getElementById('inspBody');
  const zoomLbl = document.getElementById('zoomLbl');
  const presentModal = document.getElementById('presentModal');
  const presentStage = document.getElementById('presentStage');
  const presentTitle = document.getElementById('presentTitle');

  let state = null, tool = 'select', leftTab = 'layers', rightTab = 'design';
  let zoom = 0.92, panX = 40, panY = 30, drag = null, redline = null;

  function openFigmaInlineText(n) {
    const [ax, ay] = absPos(n);
    const sx = panX + ax * zoom, sy = panY + ay * zoom;
    const inp = document.createElement('input');
    inp.type = 'text'; inp.value = n.text || '';
    inp.style.cssText = `position:absolute;left:${sx}px;top:${sy}px;width:${Math.max(120, n.w * zoom)}px;height:${Math.max(28, n.h * zoom)}px;font:${n.font_weight || 700} ${(n.font_size || 16) * zoom}px Inter,sans-serif;background:rgba(15,23,42,0.92);color:#fff;border:1.5px solid #0d99ff;border-radius:6px;padding:2px 8px;outline:none;z-index:80;`;
    canvas.parentElement.appendChild(inp);
    inp.focus(); inp.select();
    const done = async (save) => {
      if (!inp.parentElement) return;
      const v = inp.value; inp.remove();
      if (save) applyState(await rpc('update_node', { id: n.id, text: v }));
    };
    inp.onkeydown = (ev) => { if (ev.key === 'Enter') done(true); else if (ev.key === 'Escape') done(false); };
    inp.onblur = () => done(true);
  }

  function screenToWorld(sx, sy) { return [(sx - panX) / zoom, (sy - panY) / zoom]; }
  function absPos(n) {
    let x = n.x, y = n.y, cur = n;
    while (cur.parent_id && state.nodes[cur.parent_id]) { cur = state.nodes[cur.parent_id]; x += cur.x; y += cur.y; }
    return [x, y];
  }
  function roundRectPath(x, y, w, h, r) {
    const rad = Math.min(r || 0, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + rad, y); ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad); ctx.arcTo(x, y + h, x, y, rad); ctx.arcTo(x, y, x + w, y, rad); ctx.closePath();
  }

  function drawNode(id) {
    const n = state.nodes[id]; if (!n || !n.visible) return;
    const [ax, ay] = absPos(n);
    ctx.save();
    ctx.globalAlpha = n.opacity != null ? n.opacity : 1;
    if (n.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; }
    if (n.node_type === 'frame') {
      // Frame title label above top-left
      ctx.save(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = state.selection.includes(n.id) ? '#0d99ff' : '#9ca3af';
      ctx.font = `600 ${11 / zoom}px Inter, system-ui, sans-serif`;
      ctx.fillText(n.name, ax, ay - 8 / zoom);
      ctx.restore();
    }
    if (n.node_type === 'ellipse') {
      ctx.beginPath(); ctx.ellipse(ax + n.w / 2, ay + n.h / 2, n.w / 2, n.h / 2, 0, 0, Math.PI * 2);
      if (n.fill) { ctx.fillStyle = n.fill; ctx.fill(); }
      if (n.stroke && n.stroke_width > 0) { ctx.strokeStyle = n.stroke; ctx.lineWidth = n.stroke_width; ctx.stroke(); }
    } else if (n.node_type === 'text') {
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = n.fill || '#111827';
      ctx.font = `${n.font_weight || 700} ${n.font_size || 18}px Inter, Microsoft YaHei, sans-serif`;
      ctx.fillText(n.text || n.name, ax, ay + (n.font_size || 18) * 0.9);
    } else {
      roundRectPath(ax, ay, n.w, n.h, n.radius);
      if (n.fill) { ctx.fillStyle = n.fill; ctx.fill(); }
      ctx.shadowColor = 'transparent';
      if (n.stroke && n.stroke_width > 0) { ctx.strokeStyle = n.stroke; ctx.lineWidth = n.stroke_width; ctx.stroke(); }
      if (n.text) {
        ctx.fillStyle = '#ffffff'; ctx.font = `${n.font_weight || 700} ${n.font_size || 15}px Inter, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(n.text, ax + n.w / 2, ay + n.h / 2);
      }
    }
    ctx.restore();
    for (const cid of n.children || []) drawNode(cid);
  }

  function render() {
    const rect = canvas.parentElement.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#1e1e1e'; ctx.fillRect(0, 0, rect.width, rect.height);
    if (!state) return;

    ctx.save();
    ctx.translate(panX, panY); ctx.scale(zoom, zoom);

    for (const rid of state.root_ids) drawNode(rid);

    // Prototype Blue Bezier Connection Arrows (visible in Prototype tab)
    if (rightTab === 'prototype') {
      for (const n of Object.values(state.nodes)) {
        if (!n.prototype || !state.nodes[n.prototype.target_frame_id]) continue;
        const t = state.nodes[n.prototype.target_frame_id];
        const [x1, y1] = absPos(n), [x2, y2] = absPos(t);
        const sx = x1 + n.w, sy = y1 + n.h / 2, ex = x2, ey = y2 + 60;
        ctx.strokeStyle = '#0d99ff'; ctx.lineWidth = 2 / zoom;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx + 60, sy, ex - 60, ey, ex, ey); ctx.stroke();
        ctx.fillStyle = '#0d99ff'; ctx.beginPath(); ctx.arc(ex, ey, 4 / zoom, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Canvas Comment Pins
    for (const c of state.comments || []) {
      ctx.fillStyle = '#0d99ff'; ctx.beginPath(); ctx.arc(c.x, c.y, 11 / zoom, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `700 ${10 / zoom}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💬', c.x, c.y);
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(24,24,27,0.92)';
      ctx.fillRect(c.x + 14 / zoom, c.y - 12 / zoom, 210 / zoom, 24 / zoom);
      ctx.fillStyle = '#e4e4e7'; ctx.font = `${10.5 / zoom}px Inter, sans-serif`;
      ctx.fillText(c.text.slice(0, 32), c.x + 20 / zoom, c.y);
    }

    // Selection Outlines (Purple for Components/Instances, Blue for normal nodes)
    for (const id of state.selection) {
      const n = state.nodes[id]; if (!n) continue;
      const [ax, ay] = absPos(n);
      const isComp = n.node_type === 'component' || n.node_type === 'instance';
      ctx.strokeStyle = isComp ? '#9747ff' : '#0d99ff'; ctx.lineWidth = 1.6 / zoom;
      ctx.strokeRect(ax, ay, n.w, n.h);
      const hs = 6 / zoom; ctx.fillStyle = '#fff';
      for (const [hx, hy] of [[ax, ay], [ax + n.w, ay], [ax + n.w, ay + n.h], [ax, ay + n.h]]) {
        ctx.fillRect(hx - hs / 2, hy - hs / 2, hs, hs); ctx.strokeRect(hx - hs / 2, hy - hs / 2, hs, hs);
      }
    }

    if (drag && (drag.mode === 'draw' || drag.mode === 'resize') && drag.box) {
      const [x, y, w, h] = drag.box;
      ctx.strokeStyle = '#0d99ff'; ctx.lineWidth = 1.4 / zoom; ctx.setLineDash([4 / zoom, 3 / zoom]);
      ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
    }
    if (drag && drag.mode === 'marquee' && drag.box) {
      const [x, y, w, h] = drag.box;
      ctx.fillStyle = 'rgba(13,153,255,0.16)'; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#0d99ff'; ctx.lineWidth = 1.2 / zoom; ctx.strokeRect(x, y, w, h);
    }
    if (redline) {
      const [ax0, ay0, ax1, ay1] = redline.a, [bx0, by0, bx1, by1] = redline.b;
      ctx.strokeStyle = '#ff3b30'; ctx.fillStyle = '#ff3b30'; ctx.lineWidth = 1.2 / zoom; ctx.font = `700 ${10 / zoom}px monospace`;
      if (bx0 > ax1 || ax0 > bx1) {
        const lx = bx0 > ax1 ? ax1 : bx1, rx = bx0 > ax1 ? bx0 : ax0, ym = (ay0 + ay1) / 2;
        ctx.beginPath(); ctx.moveTo(lx, ym); ctx.lineTo(rx, ym); ctx.stroke();
        ctx.fillText(`${Math.round(rx - lx)}`, (lx + rx) / 2 - 8 / zoom, ym - 4 / zoom);
      }
      if (by0 > ay1 || ay0 > by1) {
        const ty = by0 > ay1 ? ay1 : by1, by = by0 > ay1 ? by0 : ay0, xm = (ax0 + ax1) / 2;
        ctx.beginPath(); ctx.moveTo(xm, ty); ctx.lineTo(xm, by); ctx.stroke();
        ctx.fillText(`${Math.round(by - ty)}`, xm + 4 / zoom, (ty + by) / 2);
      }
    }
    ctx.restore();
    zoomLbl.textContent = `${Math.round(zoom * 100)}%`;
  }

  function renderLeftRail() {
    pageList.innerHTML = '';
    for (const p of state.pages) {
      const div = document.createElement('div');
      div.className = 'page-row' + (p.index === state.active_page ? ' active' : '');
      div.textContent = p.name;
      div.onclick = async () => applyState(await rpc('switch_page', { index: p.index }));
      pageList.appendChild(div);
    }
    leftTree.innerHTML = '';
    if (leftTab === 'assets') {
      const comps = Object.values(state.nodes).filter((n) => n.node_type === 'component');
      if (!comps.length) { leftTree.innerHTML = '<div style="padding:12px;color:#7f7f7f;">选中任意对象点击 Create Component 即可添加到组件库</div>'; return; }
      for (const c of comps) {
        const card = document.createElement('div');
        card.className = 'asset-card';
        card.innerHTML = `<span>❖ ${c.name}</span><span style="color:#c4b5fd;font-size:10px;">+ 实例化</span>`;
        card.onclick = async () => applyState(await rpc('create_instance', { component_id: c.id }));
        leftTree.appendChild(card);
      }
      return;
    }
    function appendTree(id, depth) {
      const n = state.nodes[id]; if (!n) return;
      const isComp = n.node_type === 'component' || n.node_type === 'instance';
      const icon = n.node_type === 'frame' ? '#' : n.node_type === 'component' ? '❖' : n.node_type === 'instance' ? '◇' : n.node_type === 'text' ? 'T' : '▢';
      const row = document.createElement('div');
      row.className = 'tree-item' + (isComp ? ' comp' : '') + (state.selection.includes(id) ? ' sel' : '');
      row.style.paddingLeft = `${8 + depth * 14}px`;
      row.innerHTML = `<span>${icon}</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${n.name}</span>`;
      row.onclick = async () => applyState(await rpc('select', { ids: [id] }));
      leftTree.appendChild(row);
      for (const cid of n.children || []) appendTree(cid, depth + 1);
    }
    for (const rid of state.root_ids) appendTree(rid, 0);
  }

  function renderInspector() {
    const selId = state.selection[0], n = selId ? state.nodes[selId] : null;
    if (rightTab === 'dev') {
      const dc = state.dev_code || { css: '', tailwind: '' };
      inspBody.innerHTML = `
        <div class="sec"><div class="sec-hd"><span>CSS (Flexbox Auto Layout)</span><button class="btn-sm" id="cpCss">Copy</button></div><pre class="code-pre">${dc.css}</pre></div>
        <div class="sec"><div class="sec-hd"><span>Tailwind CSS</span><button class="btn-sm" id="cpTw">Copy</button></div><pre class="code-pre">${dc.tailwind || '(none)'}</pre></div>
      `;
      inspBody.querySelector('#cpCss').onclick = () => navigator.clipboard?.writeText(dc.css);
      inspBody.querySelector('#cpTw').onclick = () => navigator.clipboard?.writeText(dc.tailwind);
      return;
    }
    if (!n) {
      inspBody.innerHTML = '<div class="sec" style="color:#7f7f7f;">在画布中点击任意 Frame、按钮或组件查看 Design / Prototype / Dev 属性。</div>';
      return;
    }
    if (rightTab === 'prototype') {
      const frames = Object.values(state.nodes).filter((x) => x.node_type === 'frame');
      const curTarget = n.prototype ? n.prototype.target_frame_id : '';
      const opts = ['<option value="">None (无交互)</option>', ...frames.map((f) => `<option value="${f.id}" ${curTarget === f.id ? 'selected' : ''}>Navigate to: ${f.name}</option>`)].join('');
      inspBody.innerHTML = `
        <div class="sec">
          <div class="sec-hd"><span>Interaction (On Click)</span></div>
          <div class="field"><span>→</span><select id="pTarget">${opts}</select></div>
          <div class="field"><span>Fx</span><select id="pAnim"><option value="dissolve">Dissolve</option><option value="slide_left">Slide Left</option><option value="instant">Instant</option></select></div>
          <button class="btn-present" id="pPlayNow" style="justify-content:center;margin-top:4px;">▶ 立即演示原型</button>
        </div>
      `;
      const saveProto = async () => applyState(await rpc('set_prototype', { target_frame_id: inspBody.querySelector('#pTarget').value, animation: inspBody.querySelector('#pAnim').value }));
      inspBody.querySelector('#pTarget').onchange = saveProto;
      inspBody.querySelector('#pAnim').onchange = saveProto;
      inspBody.querySelector('#pPlayNow').onclick = openPresentModal;
      return;
    }

    // Design Tab
    inspBody.innerHTML = `
      <div class="sec">
        <div class="sec-hd"><span>Position & Size</span><span style="color:#7f7f7f">${n.node_type}</span></div>
        <div class="row2">
          <div class="field"><span>X</span><input id="fX" value="${Math.round(n.x)}" /></div>
          <div class="field"><span>Y</span><input id="fY" value="${Math.round(n.y)}" /></div>
          <div class="field"><span>W</span><input id="fW" value="${Math.round(n.w)}" /></div>
          <div class="field"><span>H</span><input id="fH" value="${Math.round(n.h)}" /></div>
          <div class="field"><span>R</span><input id="fR" value="${Math.round(n.radius)}" /></div>
          <div class="field"><span>%</span><input id="fOp" value="${Math.round(n.opacity * 100)}" /></div>
        </div>
      </div>
      <div class="sec">
        <div class="sec-hd"><span>Auto Layout</span></div>
        <div class="row2">
          <div class="field"><span>Dir</span><select id="alMode"><option value="none" ${n.auto_layout.mode === 'none' ? 'selected' : ''}>Off</option><option value="vertical" ${n.auto_layout.mode === 'vertical' ? 'selected' : ''}>Vertical ↓</option><option value="horizontal" ${n.auto_layout.mode === 'horizontal' ? 'selected' : ''}>Horizontal →</option></select></div>
          <div class="field"><span>Gap</span><input id="alGap" value="${Math.round(n.auto_layout.gap)}" /></div>
          <div class="field"><span>PX</span><input id="alPx" value="${Math.round(n.auto_layout.pad_x)}" /></div>
          <div class="field"><span>PY</span><input id="alPy" value="${Math.round(n.auto_layout.pad_y)}" /></div>
        </div>
      </div>
      <div class="sec">
        <div class="sec-hd"><span>Fill & Effects</span></div>
        <div class="row2">
          <div class="field"><span>F</span><input type="color" id="fFill" value="${n.fill || '#3b82f6'}" style="padding:0;height:20px;" /></div>
          <button class="btn-sm" id="fShadow">${n.shadow ? '✓ Drop Shadow' : '+ Drop Shadow'}</button>
        </div>
        ${n.text != null ? `<div class="field"><span>T</span><input id="fText" value="${n.text}" /></div>` : ''}
      </div>
      <div class="sec">
        <div class="sec-hd"><span>Component & Export</span></div>
        <div class="row2">
          <button class="btn-sm" id="fComp">❖ Create Comp</button>
          <button class="btn-sm" id="fInst">◇ Add Instance</button>
          <button class="btn-sm" id="fExpJson">Figma JSON</button>
          <button class="btn-sm" id="fDel" style="color:#fca5a5;">Delete</button>
        </div>
      </div>
    `;
    const upd = async (patch) => applyState(await rpc('update_node', { id: n.id, ...patch }));
    inspBody.querySelector('#fX').onchange = (e) => upd({ x: Number(e.target.value) });
    inspBody.querySelector('#fY').onchange = (e) => upd({ y: Number(e.target.value) });
    inspBody.querySelector('#fW').onchange = (e) => upd({ w: Number(e.target.value) });
    inspBody.querySelector('#fH').onchange = (e) => upd({ h: Number(e.target.value) });
    inspBody.querySelector('#fR').onchange = (e) => upd({ radius: Number(e.target.value) });
    inspBody.querySelector('#fOp').onchange = (e) => upd({ opacity: Number(e.target.value) / 100 });
    inspBody.querySelector('#alMode').onchange = (e) => upd({ al_mode: e.target.value });
    inspBody.querySelector('#alGap').onchange = (e) => upd({ al_gap: Number(e.target.value) });
    inspBody.querySelector('#alPx').onchange = (e) => upd({ al_pad_x: Number(e.target.value) });
    inspBody.querySelector('#alPy').onchange = (e) => upd({ al_pad_y: Number(e.target.value) });
    inspBody.querySelector('#fFill').oninput = (e) => upd({ fill: e.target.value });
    inspBody.querySelector('#fShadow').onclick = () => upd({ shadow: !n.shadow });
    const fTxt = inspBody.querySelector('#fText'); if (fTxt) fTxt.onchange = (e) => upd({ text: e.target.value });
    inspBody.querySelector('#fComp').onclick = async () => applyState(await rpc('create_component'));
    inspBody.querySelector('#fInst').onclick = async () => applyState(await rpc('create_instance'));
    inspBody.querySelector('#fDel').onclick = async () => applyState(await rpc('delete_selected'));
    inspBody.querySelector('#fExpJson').onclick = async () => {
      const data = await rpc('export_figma_json');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = 'design.figma.json'; a.click();
    };
  }

  function renderPresentFrame(frameId) {
    const f = state.nodes[frameId]; if (!f) return;
    presentTitle.textContent = `Prototype — ${f.name}`;
    presentStage.style.width = `${f.w}px`; presentStage.style.height = `${f.h}px`;
    presentStage.style.background = f.fill || '#fff'; presentStage.style.borderRadius = `${f.radius}px`;
    presentStage.innerHTML = '';
    for (const cid of f.children || []) {
      const c = state.nodes[cid]; if (!c || !c.visible) continue;
      const el = document.createElement('div');
      el.style.cssText = `position:absolute;left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px;border-radius:${c.radius}px;opacity:${c.opacity};display:flex;align-items:center;justify-content:${c.node_type === 'text' ? 'flex-start' : 'center'};font-size:${c.font_size}px;font-weight:${c.font_weight};`;
      if (c.node_type === 'text') { el.style.color = c.fill || '#111'; el.textContent = c.text || c.name; }
      else { el.style.background = c.fill || 'transparent'; el.style.color = '#fff'; if (c.text) el.textContent = c.text; }
      if (c.prototype && c.prototype.target_frame_id) {
        el.style.cursor = 'pointer'; el.style.boxShadow = '0 0 0 2px rgba(13,153,255,0.5)';
        el.onclick = () => renderPresentFrame(c.prototype.target_frame_id);
      }
      presentStage.appendChild(el);
    }
  }

  function openPresentModal() {
    if (!state) return;
    const firstFrame = Object.values(state.nodes).find((x) => x.node_type === 'frame');
    if (!firstFrame) return;
    presentModal.classList.add('open');
    renderPresentFrame(firstFrame.id);
  }

  function applyState(next) { state = next; renderLeftRail(); renderInspector(); render(); }

  function setTool(t) { tool = t; document.querySelectorAll('.ftool').forEach((b) => b.classList.toggle('active', b.dataset.tool === t)); }
  function setRightTab(t) {
    rightTab = t;
    document.querySelectorAll('[data-rtab]').forEach((b) => b.classList.toggle('active', b.dataset.rtab === t));
    document.getElementById('btnDevToggle').classList.toggle('active', t === 'dev');
    renderInspector(); render();
  }

  document.querySelectorAll('.ftool').forEach((b) => b.onclick = () => setTool(b.dataset.tool));
  document.querySelectorAll('[data-ltab]').forEach((b) => b.onclick = () => { leftTab = b.dataset.ltab; document.querySelectorAll('[data-ltab]').forEach((x) => x.classList.toggle('active', x === b)); renderLeftRail(); });
  document.querySelectorAll('[data-rtab]').forEach((b) => b.onclick = () => setRightTab(b.dataset.rtab));
  document.getElementById('btnDevToggle').onclick = () => setRightTab(rightTab === 'dev' ? 'design' : 'dev');
  document.getElementById('btnPresent').onclick = openPresentModal;
  document.getElementById('btnClosePresent').onclick = () => presentModal.classList.remove('open');
  document.getElementById('btnUndo').onclick = async () => applyState(await rpc('undo'));
  document.getElementById('btnRedo').onclick = async () => applyState(await rpc('redo'));
  document.getElementById('btnAddPage').onclick = async () => applyState(await rpc('add_page'));
  document.getElementById('btnResetView').onclick = () => { zoom = 0.92; panX = 40; panY = 30; render(); };

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
    const [wx, wy] = screenToWorld(sx, sy);
    zoom = Math.max(0.2, Math.min(5.0, zoom * (e.deltaY < 0 ? 1.1 : 0.9)));
    panX = sx - wx * zoom; panY = sy - wy * zoom; render();
  }, { passive: false });

  canvas.addEventListener('pointerdown', async (e) => {
    const r = canvas.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
    const [wx, wy] = screenToWorld(sx, sy);
    if (tool === 'pan' || e.button === 1) { drag = { mode: 'pan', sx, sy, ox: panX, oy: panY }; return; }
    if (tool === 'comment') {
      const text = window.prompt('输入画布评论:', 'Looks great!');
      if (text) applyState(await rpc('add_comment', { x: wx, y: wy, text }));
      setTool('select'); return;
    }
    if (tool === 'select' && state) {
      // Corner handle resize on single selected node
      if (state.selection.length === 1) {
        const sel = state.nodes[state.selection[0]];
        if (sel) {
          const [ax, ay] = absPos(sel), hr = 8 / zoom;
          for (const [k, hx, hy] of [['nw', ax, ay], ['ne', ax + sel.w, ay], ['se', ax + sel.w, ay + sel.h], ['sw', ax, ay + sel.h]]) {
            if (Math.hypot(hx - wx, hy - wy) < hr) {
              drag = { mode: 'resize', id: sel.id, k, ox: ax, oy: ay, ow: sel.w, oh: sel.h, sx: sel.x, sy: sel.y, box: [ax, ay, sel.w, sel.h] };
              return;
            }
          }
        }
      }
      const all = Object.values(state.nodes).filter((n) => n.visible).reverse();
      let hit = null;
      for (const n of all) {
        const [ax, ay] = absPos(n);
        if (wx >= ax && wx <= ax + n.w && wy >= ay && wy <= ay + n.h) { hit = n; if (n.parent_id) break; }
      }
      if (hit) {
        applyState(await rpc('select', { ids: e.shiftKey ? Array.from(new Set([...state.selection, hit.id])) : [hit.id] }));
        drag = { mode: 'move', id: hit.id, ox: wx, oy: wy, sx: hit.x, sy: hit.y };
      } else {
        applyState(await rpc('select', { ids: [] }));
        drag = { mode: 'marquee', ox: wx, oy: wy, box: [wx, wy, 0, 0] };
      }
      return;
    }
    if (tool === 'text') {
      const txt = window.prompt('输入文本:', 'Hello Figma');
      if (txt) applyState(await rpc('add_node', { node_type: 'text', x: wx, y: wy, w: 180, h: 32, text: txt }));
      setTool('select'); return;
    }
    if (['frame', 'rect', 'ellipse'].includes(tool)) {
      drag = { mode: 'draw', nt: tool, ox: wx, oy: wy, box: [wx, wy, 1, 1] };
    }
  });

  canvas.addEventListener('dblclick', (e) => {
    if (!state) return;
    const r = canvas.getBoundingClientRect(), [wx, wy] = screenToWorld(e.clientX - r.left, e.clientY - r.top);
    for (const n of Object.values(state.nodes).filter((x) => x.visible && x.text != null).reverse()) {
      const [ax, ay] = absPos(n);
      if (wx >= ax && wx <= ax + n.w && wy >= ay && wy <= ay + n.h) { openFigmaInlineText(n); return; }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
    const [wx, wy] = screenToWorld(sx, sy);
    if (!drag && e.altKey && state && state.selection.length === 1) {
      const sel = state.nodes[state.selection[0]];
      const hov = Object.values(state.nodes).reverse().find((n) => n.visible && n.id !== sel.id && (() => { const [ax, ay] = absPos(n); return wx >= ax && wx <= ax + n.w && wy >= ay && wy <= ay + n.h; })());
      if (sel && hov) {
        const [ax, ay] = absPos(sel), [bx, by] = absPos(hov);
        redline = { a: [ax, ay, ax + sel.w, ay + sel.h], b: [bx, by, bx + hov.w, by + hov.h] };
        render(); return;
      }
    } else if (redline) { redline = null; render(); }

    if (!drag) return;
    if (drag.mode === 'pan') { panX = drag.ox + (sx - drag.sx); panY = drag.oy + (sy - drag.sy); render(); }
    else if (drag.mode === 'marquee') {
      drag.box = [Math.min(drag.ox, wx), Math.min(drag.oy, wy), Math.abs(wx - drag.ox), Math.abs(wy - drag.oy)];
      render();
    } else if (drag.mode === 'draw') {
      let w = Math.max(8, Math.abs(wx - drag.ox)), h = Math.max(8, Math.abs(wy - drag.oy));
      if (e.shiftKey) { const s = Math.max(w, h); w = s; h = s; }
      drag.box = [Math.min(drag.ox, wx), Math.min(drag.oy, wy), w, h]; render();
    } else if (drag.mode === 'resize') {
      let x0 = drag.ox, y0 = drag.oy, x1 = drag.ox + drag.ow, y1 = drag.oy + drag.oh;
      if (drag.k.includes('w')) x0 = wx; if (drag.k.includes('e')) x1 = wx;
      if (drag.k.includes('n')) y0 = wy; if (drag.k.includes('s')) y1 = wy;
      let nw = Math.max(12, Math.abs(x1 - x0)), nh = Math.max(12, Math.abs(y1 - y0));
      if (e.shiftKey) { const sc = Math.max(nw / drag.ow, nh / drag.oh); nw = drag.ow * sc; nh = drag.oh * sc; }
      drag.box = [Math.min(x0, x1), Math.min(y0, y1), nw, nh]; render();
    }
  });

  window.addEventListener('pointerup', async (e) => {
    if (!drag) return;
    const r = canvas.getBoundingClientRect(), [wx, wy] = screenToWorld(e.clientX - r.left, e.clientY - r.top);
    const cur = drag; drag = null;
    if (cur.mode === 'move') {
      const dx = wx - cur.ox, dy = wy - cur.oy;
      if (Math.hypot(dx, dy) > 2) applyState(await rpc('update_node', { id: cur.id, x: cur.sx + dx, y: cur.sy + dy }));
    } else if (cur.mode === 'marquee') {
      const [bx, by, bw, bh] = cur.box;
      if (bw > 4 && bh > 4 && state) {
        const ids = Object.values(state.nodes).filter((n) => { const [ax, ay] = absPos(n); return n.visible && ax <= bx + bw && ax + n.w >= bx && ay <= by + bh && ay + n.h >= by; }).map((n) => n.id);
        applyState(await rpc('select', { ids }));
      } else render();
    } else if (cur.mode === 'resize') {
      const [nx, ny, nw, nh] = cur.box;
      applyState(await rpc('update_node', { id: cur.id, x: cur.sx + (nx - cur.ox), y: cur.sy + (ny - cur.oy), w: nw, h: nh }));
    } else if (cur.mode === 'draw') {
      const [x, y, w, h] = cur.box;
      applyState(await rpc('add_node', { node_type: cur.nt, x, y, w: w < 10 ? 220 : w, h: h < 10 ? 140 : h }));
      setTool('select');
    }
  });

  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (e.ctrlKey && e.key.toLowerCase() === 'z') document.getElementById('btnUndo').click();
    else if (e.ctrlKey && e.key.toLowerCase() === 'y') document.getElementById('btnRedo').click();
    else if (e.key === 'Delete') rpc('delete_selected').then(applyState);
    else if (!e.ctrlKey && !e.metaKey) {
      const map = { v: 'select', f: 'frame', r: 'rect', o: 'ellipse', t: 'text', c: 'comment', h: 'pan' };
      if (map[e.key.toLowerCase()]) setTool(map[e.key.toLowerCase()]);
    }
  });

  window.addEventListener('resize', render);

  fetch('/api/rpc', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"method":"get_state","params":{}}' })
    .then((r) => r.ok ? r.json() : Promise.reject())
    .then((d) => { if (d && d.ok) { useBackend = true; applyState(d.result); } else { applyState(localDispatch('get_state')); } })
    .catch(() => { applyState(localDispatch('get_state')); });
})();
