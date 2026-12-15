/**
 * AW Cards - standalone custom cards for Home Assistant.
 * Each card is a thin wrapper that builds a config and renders custom:button-card.
 * No build step, no external imports.
 */
(() => {
  const VERSION = "0.1.0";

  // Turn a real JS function into a button-card template. The function body is evaluated
  // inside button-card, where `variables`, `states` and `entity` are in scope.
  const tpl = (fn) => `[[[ return (${fn.toString()})(); ]]]`;

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"'`]/g, (c) => `&#${c.charCodeAt(0)};`);

  // Entity ids end up inside inline event handlers, so only accept the strict format.
  const ENTITY_ID = /^[a-z0-9_]+\.[a-z0-9_]+$/;

  const entityField = (name, domain, required = false, deviceClass) => ({
    name,
    required,
    selector: { entity: { domain, ...(deviceClass ? { device_class: deviceClass } : {}) } },
  });
  const textField = (name) => ({ name, selector: { text: {} } });
  const boolField = (name) => ({ name, selector: { boolean: {} } });
  const selectField = (name, options) => ({ name, selector: { select: { mode: "dropdown", options } } });
  const iconField = (name) => ({ name, selector: { icon: {} } });
  const numberField = (name) => ({ name, selector: { number: { mode: "box", step: 0.5 } } });

  const findEntity = (hass, domain, deviceClass) =>
    Object.keys(hass?.states ?? {}).find(
      (id) =>
        id.startsWith(`${domain}.`) &&
        (!deviceClass || hass.states[id].attributes.device_class === deviceClass)
    ) ?? `${domain}.example`;

  const miniGraph = (entity, color, height) => ({
    type: "custom:mini-graph-card",
    entities: [{ entity, color }],
    line_width: 0,
    height,
    show: { icon: false, name: false, state: false, legend: false, labels: false },
    card_mod: { style: "ha-card { border: none; background: none; box-shadow: none; border-radius: 12px; }" },
  });

  // ---------------------------------------------------------------- climate_row

  const climateRow = (c) => ({
    entity: c.temp_entity,
    name: c.name ?? "",
    icon: c.icon || "mdi:thermometer",
    variables: { temp_entity: c.temp_entity, hum_entity: c.hum_entity },
    triggers_update: [c.temp_entity, c.hum_entity],
    show_icon: true,
    show_state: false,
    show_name: true,
    show_label: false,
    tap_action: { action: "more-info" },
    styles: {
      card: [
        { "background-color": "rgba(40, 46, 54, 0.95)" },
        { "border-radius": "14px" },
        { padding: "12px 14px" },
        { height: "78px" },
        { "box-shadow": "0 6px 16px rgba(0,0,0,0.35)" },
        { overflow: "hidden" },
      ],
      grid: [
        { "grid-template-areas": '"i n h" "i t h" "bar bar bar"' },
        { "grid-template-columns": "46px 1fr min-content" },
        { "grid-template-rows": "min-content min-content 8px" },
        { "column-gap": "12px" },
        { "row-gap": "2px" },
        { "align-items": "center" },
      ],
      img_cell: [
        { "grid-area": "i" },
        { "place-self": "center" },
        { width: "40px" },
        { height: "40px" },
        { "border-radius": "12px" },
        { "background-color": "rgba(0,0,0,0.18)" },
      ],
      icon: [
        { width: "22px" },
        {
          color: tpl(() => {
            const t = parseFloat(states[variables.temp_entity]?.state);
            if (!Number.isFinite(t)) return "rgba(200,200,200,0.85)";
            if (t < 18) return "rgba(86,156,214,0.95)";
            if (t < 23) return "rgba(88,190,140,0.95)";
            if (t < 27) return "rgba(245,200,90,0.95)";
            return "rgba(235,90,90,0.95)";
          }),
        },
      ],
      name: [
        { "grid-area": "n" },
        { "justify-self": "center" },
        { "text-align": "center" },
        { "font-weight": "700" },
        { "font-size": "16px" },
        { color: "rgba(255,255,255,0.92)" },
      ],
      custom_fields: {
        t: [{ "grid-area": "t" }, { "justify-self": "center" }],
        h: [{ "grid-area": "h" }, { "justify-self": "end" }],
        bar: [{ "grid-area": "bar" }, { width: "100%" }],
      },
    },
    custom_fields: {
      t: tpl(() => {
        const t = parseFloat(states[variables.temp_entity]?.state);
        const v = Number.isFinite(t) ? t.toFixed(1).replace(".", ",") : "—";
        return `<div style="font-weight:700;font-size:18px;color:rgba(255,255,255,0.92);">${v} °C</div>`;
      }),
      h: tpl(() => {
        const h = parseFloat(states[variables.hum_entity]?.state);
        const v = Number.isFinite(h) ? Math.round(h) : "—";
        return `<div style="font-weight:700;font-size:18px;color:rgba(120,200,255,0.95);">${v} %</div>`;
      }),
      bar: tpl(() => {
        const h = parseFloat(states[variables.hum_entity]?.state);
        const pct = Number.isFinite(h) ? Math.min(100, Math.max(0, h)) : 0;
        return `
          <div style="width:100%;height:6px;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:rgba(120,200,255,0.9);"></div>
          </div>`;
      }),
    },
  });

  // ---------------------------------------------------------------- sonos player

  const sonosStyles = `
    .sonos-title-marquee { width: 100%; overflow: hidden; white-space: nowrap; display: block; }
    .sonos-title-text { display: inline-block; white-space: nowrap; color: white; font-size: 12px;
      line-height: 12px; text-align: left; min-width: 100%; }
    .sonos-title-scroll { animation: sonosScroll 12s linear infinite; padding-right: 32px; }
    @keyframes sonosScroll { 0% { transform: translateX(0); } 15% { transform: translateX(0); }
      100% { transform: translateX(-100%); } }
    .sonos-volume-bar { width: 100%; height: 36px; background: #274653; border-radius: 8px;
      position: relative; overflow: hidden; touch-action: none; -webkit-user-select: none; user-select: none; }
    .sonos-volume-fill { height: 100%; border-radius: 8px;
      transition: width 0.03s linear, background 0.12s ease; pointer-events: none; }
    .sonos-volume-hitbox { position: absolute; inset: 0; cursor: pointer; touch-action: none;
      -webkit-user-select: none; user-select: none; z-index: 2; }
    .sonos-controls-row { width: 100%; display: flex; gap: 8px; align-items: stretch; justify-content: stretch; }
    .sonos-media-btn, .sonos-play-btn { height: 36px; background: #4a4a4a; border-radius: 10px; display: flex;
      align-items: center; justify-content: center; cursor: pointer; box-sizing: border-box;
      transition: transform 0.12s ease, background 0.12s ease, opacity 0.12s ease; pointer-events: auto; }
    .sonos-media-btn:active, .sonos-play-btn:active { transform: scale(0.97); background: #5a5a5a; }
    .sonos-media-btn { flex: 1; }
    .sonos-play-btn { width: 100%; animation: sonosPulse 2s infinite; }
    .sonos-media-btn ha-icon, .sonos-play-btn ha-icon { color: white; width: 22px; height: 22px;
      --mdc-icon-size: 22px; display: block; margin: auto; }
    @keyframes sonosPulse { 0% { opacity: 0.72; } 50% { opacity: 1; } 100% { opacity: 0.72; } }
  `;

  const sonosPlayer = (c) => ({
    entity: c.entity,
    variables: {
      entity: c.entity,
      speaker_name: escapeHtml(c.speaker_name),
      speaker_icon: escapeHtml(c.icon || "phu:sonos-one"),
    },
    triggers_update: [c.entity],
    show_icon: false,
    show_name: false,
    show_state: false,
    tap_action: { action: "none" },
    custom_fields: {
      icon: tpl(() => `<ha-icon icon="${variables.speaker_icon}"
        style="width:50px;height:50px;color:white;display:block;--mdc-icon-size:50px;"></ha-icon>`),
      name: tpl(() => variables.speaker_name),
      title: tpl(() => {
        const title = String(states[variables.entity]?.attributes?.media_title ?? "Idle")
          .replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
        return `<div class="sonos-title-marquee"><div class="sonos-title-text sonos-title-scroll">${title}</div></div>`;
      }),
      bar: tpl(() => {
        const percent = Math.round((states[variables.entity]?.attributes?.volume_level ?? 0) * 100);
        const color = percent > 70 ? "#EE4E4E" : percent < 30 ? "#8FD3FF" : "#1f9bd1";
        // Pointer events cover mouse and touch with a single handler
        return `
          <div class="sonos-volume-bar">
            <div class="sonos-volume-fill" style="width:${percent}%; background:${color};"></div>
            <div class="sonos-volume-hitbox"
              onclick="event.stopPropagation();"
              onpointerdown="
                event.stopPropagation();
                event.preventDefault();
                const Bar = this.parentElement;
                const Fill = Bar.querySelector('.sonos-volume-fill');
                const Hass = document.querySelector('home-assistant').hass;
                let Pct = ${percent};
                const Update = (X) => {
                  const Rect = Bar.getBoundingClientRect();
                  Pct = Math.max(0, Math.min(100, Math.round(((X - Rect.left) / Rect.width) * 100)));
                  Fill.style.width = Pct + '%';
                  Fill.style.background = Pct > 70 ? '#EE4E4E' : Pct < 30 ? '#8FD3FF' : '#1f9bd1';
                };
                const Move = (Ev) => { Ev.stopPropagation(); Update(Ev.clientX); };
                const Up = (Ev) => {
                  Ev.stopPropagation();
                  Hass.callService('media_player', 'volume_set', { entity_id: '${variables.entity}', volume_level: Pct / 100 });
                  window.removeEventListener('pointermove', Move);
                  window.removeEventListener('pointerup', Up);
                  window.removeEventListener('pointercancel', Up);
                };
                Update(event.clientX);
                window.addEventListener('pointermove', Move);
                window.addEventListener('pointerup', Up);
                window.addEventListener('pointercancel', Up);
              "></div>
          </div>`;
      }),
      controls: tpl(() => {
        const state = states[variables.entity]?.state ?? "idle";
        const button = (cls, service, icon) => `
          <div class="${cls}" onclick="
            event.stopPropagation();
            event.preventDefault();
            document.querySelector('home-assistant').hass.callService('media_player', '${service}', { entity_id: '${variables.entity}' });
          "><ha-icon icon="${icon}"></ha-icon></div>`;
        if (["paused", "idle", "standby", "off"].includes(state)) {
          return button("sonos-play-btn", "media_play", "mdi:play");
        }
        return `<div class="sonos-controls-row">
          ${button("sonos-media-btn", "media_pause", "mdi:pause")}
          ${button("sonos-media-btn", "media_next_track", "mdi:skip-next")}
        </div>`;
      }),
    },
    styles: {
      grid: [
        { "grid-template-areas": '"icon name name" "icon title title" "bar bar controls"' },
        { "grid-template-columns": "60px 1fr 33%" },
        { "grid-template-rows": "35px 13px 35px" },
        { "column-gap": "12px" },
        { "row-gap": "2px" },
      ],
      card: [
        { padding: "0" },
        { height: "100px" },
        { "border-radius": "12px" },
        { background: "#2b2c2c" },
        { border: "1px solid rgba(255,255,255,0.04)" },
        { position: "relative" },
        { overflow: "hidden" },
        { "pointer-events": "none" },
      ],
      custom_fields: {
        icon: [
          { "grid-area": "icon" }, { "align-self": "start" }, { "justify-self": "start" },
          { "margin-top": "0px" }, { "margin-left": "18px" }, { width: "50px" }, { height: "50px" },
        ],
        name: [
          { "grid-area": "name" }, { "align-self": "start" }, { "justify-self": "start" },
          { "margin-top": "10px" }, { "margin-left": "0" }, { width: "100%" }, { "text-align": "left" },
          { "font-size": "24px" }, { "line-height": "24px" }, { "font-weight": "700" }, { color: "white" },
        ],
        title: [
          { "grid-area": "title" }, { "align-self": "start" }, { "justify-self": "start" },
          { "margin-top": "0" }, { "margin-left": "0" }, { width: "100%" }, { "text-align": "left" },
          { overflow: "hidden" }, { "font-size": "14px" }, { "line-height": "14px" }, { color: "white" },
        ],
        bar: [
          { "grid-area": "bar" }, { "align-self": "end" }, { "justify-self": "stretch" },
          { "margin-left": "18px" }, { "margin-right": "10px" }, { "margin-bottom": "-5px" },
          { width: "100%" }, { "pointer-events": "auto" },
        ],
        controls: [
          { "grid-area": "controls" }, { "align-self": "end" }, { "justify-self": "stretch" },
          { "margin-right": "18px" }, { "margin-left": "10px" }, { "margin-bottom": "-5px" },
          { width: "calc(100% - 18px)" }, { "pointer-events": "auto" },
        ],
      },
    },
    extra_styles: sonosStyles,
  });

  // ---------------------------------------------------------------- animated room climate

  const roomGlow = (c) => ({
    variables: { temp: c.temp_entity, hum: c.hum_entity, room: escapeHtml(c.room_name), animate: c.animation !== false },
    triggers_update: [c.temp_entity, c.hum_entity],
    show_icon: false,
    show_state: false,
    show_name: false,
    styles: {
      card: [
        { height: r("64px", "68px", "72px") },
        { padding: r("10px 12px", "11px 14px", "12px 16px") },
        { "border-radius": "12px" },
        { border: "1px solid rgba(255,255,255,0.12)" },
        { "box-shadow": "none" },
        { background: c.animation === false ? "rgba(40,40,40,0.9)" : "transparent" },
        { position: "relative" },
        { overflow: "hidden" },
      ],
      grid: [
        { "grid-template-areas": '"bg bg bg" "spacer temp hum" "spacer label hum"' },
        { "grid-template-columns": "6px 1fr min-content" },
        { "grid-template-rows": "0px min-content min-content" },
        { "column-gap": "12px" },
      ],
      custom_fields: {
        bg: [{ position: "absolute" }, { inset: "0" }, { "z-index": "0" }, { "pointer-events": "none" }],
        spacer: [{ "z-index": "1" }],
        temp: [{ "align-self": "center" }, { "justify-self": "center" }, { "z-index": "2" }],
        label: [{ "align-self": "start" }, { "justify-self": "center" }, { "z-index": "2" }],
        hum: [{ "align-self": "center" }, { "justify-self": "end" }, { "z-index": "2" }],
      },
    },
    custom_fields: {
      bg: tpl(() => {
        if (!variables.animate) return "";
        const obj = states[variables.temp];
        const temp = obj && obj.state !== "unknown" && obj.state !== "unavailable" ? Number(obj.state) : null;
        let rgb = "0,140,255";
        let duration = 3.0;
        if (temp !== null) {
          if (temp < 16) { rgb = "0,140,255"; duration = 4.4; }
          else if (temp < 18) { rgb = "255,210,40"; duration = 3.4; }
          else if (temp < 22) { rgb = "255,150,40"; duration = 3.0; }
          else if (temp < 25) { rgb = "255,115,20"; duration = 2.4; }
          else { rgb = "255,40,40"; duration = 2.0; }
        }
        return `
          <style>
            .rt-bg-wrap { position:absolute; inset:0; overflow:hidden; pointer-events:none; }
            .rt-left-glow { position:absolute; inset:0; }
            .rt-left-glow::before { content:""; position:absolute; left:0; top:0; bottom:0; width:3px;
              background:rgba(${rgb},0.95); opacity:0.55; }
            .rt-left-glow::after { content:""; position:absolute; left:0; top:0; bottom:0; width:90px;
              background:linear-gradient(90deg, rgba(${rgb},0.65) 0%, rgba(${rgb},0.38) 22%,
                rgba(${rgb},0.18) 48%, rgba(${rgb},0) 100%);
              filter:blur(26px); opacity:0.95; animation:rt-left-grow ${duration}s ease-in-out infinite; }
            .rt-soft-tint { position:absolute; inset:0; opacity:0.75;
              background:linear-gradient(90deg, rgba(${rgb},0.10) 0%, rgba(${rgb},0.05) 28%, rgba(0,0,0,0) 65%); }
            @keyframes rt-left-grow {
              0%, 100% { width:90px; filter:blur(26px); opacity:0.85; }
              50% { width:210px; filter:blur(44px); opacity:1; }
            }
          </style>
          <div class="rt-bg-wrap"><div class="rt-left-glow"></div><div class="rt-soft-tint"></div></div>`;
      }),
      spacer: tpl(() => ""),
      temp: tpl(() => {
        const obj = states[variables.temp];
        const value = obj && obj.state !== "unknown" && obj.state !== "unavailable"
          ? Number(obj.state).toFixed(1) : "—";
        return `
          <div style="display:flex;align-items:baseline;justify-content:center;gap:8px;width:100%;">
            <ha-icon icon="mdi:thermometer" style="width:20px;height:20px;color:rgba(255,255,255,0.85);pointer-events:none;"></ha-icon>
            <div style="font-size:34px;font-weight:700;line-height:1;color:white;white-space:nowrap;">${value}</div>
          </div>`;
      }),
      label: tpl(() => `<div style="font-size:14px;font-weight:600;opacity:0.6;color:white;text-align:center;width:100%;margin-top:2px;white-space:nowrap;">${variables.room}</div>`),
      hum: tpl(() => {
        const obj = states[variables.hum];
        const hum = obj && obj.state !== "unknown" && obj.state !== "unavailable" ? Number(obj.state) : null;
        let color = "rgba(255,255,255,0.90)";
        if (hum !== null && hum >= 50 && hum <= 65) color = "rgba(51,153,255,0.95)";
        if (hum !== null && hum > 65) color = "rgba(249,65,68,0.95)";
        const text = hum !== null ? `${hum.toFixed(0)}%` : "—";
        return `
          <div style="display:flex;align-items:center;gap:6px;color:${color};">
            <ha-icon icon="mdi:water-percent" style="width:18px;height:18px;color:${color};"></ha-icon>
            <span style="font-size:20px;font-weight:700;">${text}</span>
          </div>`;
      }),
    },
  });

  // ---------------------------------------------------------------- door indicator

  const doorIndicator = (c) => ({
    entity: c.entity,
    name: c.name,
    triggers_update: [c.entity],
    show_name: true,
    show_state: false,
    show_icon: true,
    layout: "icon_name",
    tap_action: { action: "none" },
    hold_action: { action: "none" },
    double_tap_action: { action: "none" },
    icon: "mdi:door",
    state: [
      { value: "on", icon: "mdi:door-open" },
      { value: "off", icon: "mdi:door" },
    ],
    styles: {
      card: [
        { "background-color": "white" },
        { "border-radius": "24px" },
        { "box-shadow": "none" },
        { padding: "4px 12px 4px 4px" },
        { "pointer-events": "none" },
      ],
      grid: [
        { "grid-template-areas": '"i n"' },
        { "grid-template-columns": "36px 1fr" },
        { "grid-template-rows": "1fr" },
        { "column-gap": "10px" },
        { "align-items": "center" },
      ],
      img_cell: [
        { width: "36px" }, { height: "36px" }, { "border-radius": "50%" }, { "background-color": "black" },
        { display: "flex" }, { "justify-content": "center" }, { "align-items": "center" },
        { "justify-self": "start" }, { "align-self": "center" },
      ],
      icon: [{ "--mdc-icon-size": "26px" }, { color: "white" }, { width: "26px" }, { height: "26px" }],
      name: [{ color: "black" }, { "justify-self": "start" }, { "align-self": "center" }, { padding: "0" }],
    },
  });

  // ---------------------------------------------------------------- room card with graph

  const roomGraph = (c) => ({
    variables: {
      room_name: escapeHtml(c.room_name),
      temp_entity: c.temp_entity,
      hum_entity: c.hum_entity,
      hum_alert: Number(c.hum_alert ?? 55),
    },
    triggers_update: [c.temp_entity, c.hum_entity],
    show_icon: false,
    show_name: false,
    show_label: false,
    custom_fields: {
      temp: tpl(() => {
        const value = parseFloat(states[variables.temp_entity]?.state);
        return isNaN(value) ? "--°" : Math.round(value * 10) / 10 + "°";
      }),
      hum: tpl(() => {
        const value = parseFloat(states[variables.hum_entity]?.state);
        return isNaN(value) ? "--%" : Math.round(value * 10) / 10 + "%";
      }),
      name: tpl(() => variables.room_name),
      graph: {
        card: miniGraph(
          c.temp_entity,
          tpl(() => {
            const hum = parseFloat(states[variables.hum_entity]?.state);
            return !isNaN(hum) && hum >= variables.hum_alert ? "#EE4E4E" : "#8FD3FF";
          }),
          c.large ? 140 : 80
        ),
      },
    },
    styles: {
      grid: [
        { "grid-template-areas": '"temp hum" "name name"' },
        { "grid-template-columns": "1fr min-content" },
        { "grid-template-rows": "auto auto" },
        { "column-gap": "16px" },
      ],
      card: [
        { padding: c.large ? "24px" : r("12px", "14px", "18px") }, ...(c.large ? [] : [tileHeight()]), { "border-radius": "12px" },
        { position: "relative" }, { overflow: "hidden" },
      ],
      custom_fields: {
        temp: [
          { "grid-area": "temp" }, { "justify-self": "start" }, { "font-size": r("42px", "54px", "66px") },
          { "line-height": r("42px", "54px", "66px") }, { "font-weight": "300" },
          {
            color: tpl(() => {
              const t = parseFloat(states[variables.temp_entity]?.state);
              if (isNaN(t)) return "white";
              if (t > 25) return "#EE4E4E";
              if (t < 15) return "#8FD3FF";
              return "white";
            }),
          },
        ],
        hum: [
          { "grid-area": "hum" }, { "justify-self": "end" }, { "font-size": r("20px", "24px", "28px") },
          { "line-height": r("20px", "24px", "28px") }, { "font-weight": "400" }, { color: "rgba(255,255,255,0.85)" },
          { "padding-top": "12px" },
        ],
        name: [
          { "grid-area": "name" }, { "justify-self": "start" }, { "font-size": "14px" },
          { "letter-spacing": "0.08em" }, { "text-transform": "uppercase" },
          { color: "rgba(255,255,255,0.6)" }, { "padding-top": "4px" },
        ],
        graph: [{ position: "absolute" }, { left: "0" }, { bottom: "0" }, { width: "100%" }, { "z-index": "0" }],
      },
    },
  });

  // ---------------------------------------------------------------- thermostat

  const thermostat = (c) => ({
    entity: c.entity,
    name: c.name ?? "",
    variables: {
      temp_entity: c.temp_entity ?? null,
      hum_entity: c.hum_entity ?? null,
      up_script: c.up_script ?? null,
      down_script: c.down_script ?? null,
      step: Number(c.step ?? 0.5),
    },
    triggers_update: [c.entity, c.temp_entity, c.hum_entity].filter(Boolean),
    styles: {
      grid: [
        { "grid-template-areas": '"temp btn2 btn1" "n btn2 btn1"' },
        { "grid-template-columns": "1fr min-content min-content" },
        { "grid-template-rows": "65% 1fr" },
      ],
      card: [{ height: "160px" }, { padding: "6px" }, { "border-radius": "12px" }],
      name: [
        { "justify-self": "start" }, { "align-self": "start" }, { "font-size": "14px" },
        { "padding-left": "20px" }, { color: "rgba(255,255,255,0.6)" },
        { "letter-spacing": "0.08em" }, { "text-transform": "uppercase" },
      ],
      custom_fields: {
        graph: [{ position: "absolute" }, { width: "100%" }, { left: "0" }, { bottom: "0" }],
        temp: [
          { "justify-self": "start" }, { "align-self": "end" }, { "font-size": "2.6em" },
          { "font-weight": "300" }, { "padding-left": "20px" }, { color: "white" },
        ],
        btn1: [
          { "grid-area": "btn1" }, { "justify-self": "end" }, { "align-self": "stretch" },
          { "padding-right": "8px" }, { "padding-top": "6px" }, { "padding-bottom": "6px" },
          { "pointer-events": "auto" }, { "z-index": "10" },
        ],
        btn2: [
          { "grid-area": "btn2" }, { "justify-self": "end" }, { "align-self": "stretch" },
          { "padding-right": "4px" }, { "padding-top": "6px" }, { "padding-bottom": "6px" },
          { "pointer-events": "auto" }, { "z-index": "10" },
        ],
      },
    },
    custom_fields: {
      btn2: tpl(() => {
        const cell = (mode, active, rgb, hex, icon, radius, call) => `
          <div onmousedown="event.stopPropagation();" onclick="
              event.stopPropagation();
              event.preventDefault();
              document.querySelector('home-assistant').hass.callService('climate', ${call});
            "
            style="flex:1;background:${active ? rgb : "rgba(255,255,255,0.1)"};border-radius:${radius};display:flex;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto;">
            <ha-icon icon="${icon}" style="width:18px;height:18px;color:${active ? hex : "rgba(255,255,255,0.6)"};--mdc-icon-size:18px;"></ha-icon>
          </div>`;
        return `
          <div style="display:flex;flex-direction:column;gap:2px;height:100%;width:34px;">
            ${cell("off", entity?.state === "off", "rgba(143,211,255,0.3)", "#8FD3FF", "mdi:power-off", "8px 8px 0 0",
              `'turn_off', { entity_id: '${entity.entity_id}' }`)}
            ${cell("heat", entity?.state === "heat", "rgba(238,78,78,0.3)", "#EE4E4E", "mdi:heat-wave", "0",
              `'set_hvac_mode', { entity_id: '${entity.entity_id}', hvac_mode: 'heat' }`)}
            <div style="flex:1;pointer-events:none;"></div>
          </div>`;
      }),
      btn1: tpl(() => {
        const target = Number(entity?.attributes?.temperature ?? 20);
        const cell = (script, next, icon, radius) => `
          <div onmousedown="event.stopPropagation();" onclick="
              event.stopPropagation();
              event.preventDefault();
              document.querySelector('home-assistant').hass.callService(${script
                ? `'script', '${script.replace("script.", "")}', {}`
                : `'climate', 'set_temperature', { entity_id: '${entity.entity_id}', temperature: ${next} }`});
            "
            style="flex:1;background:rgba(255,255,255,0.1);border-radius:${radius};display:flex;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto;">
            <ha-icon icon="${icon}" style="width:22px;height:22px;color:rgba(255,255,255,0.8);--mdc-icon-size:22px;"></ha-icon>
          </div>`;
        return `
          <div style="display:flex;flex-direction:column;gap:2px;height:100%;width:34px;">
            ${cell(variables.up_script, target + variables.step, "mdi:chevron-up", "8px 8px 0 0")}
            <div style="flex:1;background:rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;pointer-events:none;">
              <span style="color:white;font-size:13px;font-weight:700;">${target}°</span>
            </div>
            ${cell(variables.down_script, target - variables.step, "mdi:chevron-down", "0 0 8px 8px")}
          </div>`;
      }),
      temp: tpl(() => {
        const t = parseFloat(variables.temp_entity
          ? states[variables.temp_entity]?.state
          : entity?.attributes?.current_temperature);
        const h = parseFloat(variables.hum_entity ? states[variables.hum_entity]?.state : NaN);
        const tText = isNaN(t) ? "--°" : t.toFixed(1) + "°";
        const hText = isNaN(h) ? "" : ` <span style="font-size:14px;color:rgba(255,255,255,0.7);">${h.toFixed(1)}%</span>`;
        return tText + hText;
      }),
      ...(c.temp_entity ? { graph: { card: miniGraph(c.temp_entity, "rgba(143,211,255,0.4)", 60) } } : {}),
    },
  });

  // ---------------------------------------------------------------- climate_row, gradient variant

  const climateGradient = (c) => {
    const base = climateRow(c);
    const temperature = { temp_entity: c.temp_entity, hum_entity: c.hum_entity };
    return {
      ...base,
      variables: temperature,
      icon: c.icon || tpl(() => {
        const t = parseFloat(states[variables.temp_entity]?.state);
        if (!Number.isFinite(t)) return "mdi:thermometer";
        if (t < 18) return "mdi:snowflake";
        if (t < 25) return "mdi:thermometer";
        return "mdi:fire";
      }),
      custom_fields: {
        temp: tpl(() => {
          const t = parseFloat(states[variables.temp_entity]?.state);
          return `<div>${Number.isFinite(t) ? t.toFixed(1).replace(".", ",") : "—"} °C</div>`;
        }),
        hum: tpl(() => {
          const h = parseFloat(states[variables.hum_entity]?.state);
          const t = parseFloat(states[variables.temp_entity]?.state);
          let color = "rgba(255,255,255,0.95)";
          if (h > 65) color = "#F94144";
          else if (h >= 50 && Number.isFinite(t)) {
            color = t < 18 ? "#7FA4C2" : t < 22 ? "#CFE3B8" : t < 25 ? "#FBCB84" : "#FBA3A6";
          }
          return `<div style="color:${color};">${Number.isFinite(h) ? Math.round(h) : "—"} %</div>`;
        }),
      },
      styles: {
        card: [
          { "border-radius": "14px" }, { padding: "12px 14px" }, { height: "78px" }, { overflow: "hidden" },
          { "box-shadow": "0 6px 18px rgba(0,0,0,0.35)" }, { color: "rgba(255,255,255,0.95)" },
          {
            background: tpl(() => {
              const t = parseFloat(states[variables.temp_entity]?.state);
              if (!Number.isFinite(t)) return "linear-gradient(90deg,#666,#444)";
              if (t < 18) return "linear-gradient(90deg,#1C5A93,#0F4C81)";
              if (t < 22) return "linear-gradient(90deg,#A8CF8A,#90BE6D)";
              if (t < 25) return "linear-gradient(90deg,#FBCB84,#F8961E)";
              return "linear-gradient(90deg,#FB6A6E,#F94144)";
            }),
          },
        ],
        grid: [
          { "grid-template-areas": '"i n hum" "i temp hum"' }, { "grid-template-columns": "28px 1fr min-content" },
          { "grid-template-rows": "min-content min-content" }, { "column-gap": "10px" }, { "row-gap": "2px" },
          { "align-items": "center" },
        ],
        img_cell: [
          { "grid-area": "i" }, { "place-self": "center" }, { width: "28px" }, { height: "28px" },
          { background: "none" }, { "box-shadow": "none" }, { "border-radius": "0" }, { padding: "0" },
        ],
        icon: [
          { width: "22px" },
          {
            color: tpl(() => {
              const t = parseFloat(states[variables.temp_entity]?.state);
              if (!Number.isFinite(t)) return "#ccc";
              if (t < 18) return "#0B3A63";
              if (t < 22) return "#6E8E54";
              if (t < 25) return "#C57A10";
              return "#B92D32";
            }),
          },
        ],
        name: [{ "grid-area": "n" }, { "justify-self": "center" }, { "text-align": "center" },
          { "font-weight": "700" }, { "font-size": "16px" }],
        custom_fields: {
          temp: [{ "grid-area": "temp" }, { "justify-self": "center" }, { "font-size": "18px" }, { "font-weight": "700" }],
          hum: [{ "grid-area": "hum" }, { "justify-self": "end" }, { "font-size": "16px" }, { "font-weight": "700" }],
        },
      },
    };
  };

  // ---------------------------------------------------------------- room pill with history

  const roomPill = (c) => ({
    entity: c.temp_entity,
    variables: { temp_entity: c.temp_entity, hum_entity: c.hum_entity, room: escapeHtml(c.room_name) },
    triggers_update: [c.temp_entity, c.hum_entity],
    show_icon: false,
    show_state: false,
    show_name: false,
    custom_fields: {
      i: tpl(() => `
        <div style="width:70px;height:70px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.35);box-shadow:inset 0 0 0 1px rgba(255,255,255,0.06);">
          <ha-icon icon="mdi:thermometer" style="width:30px;height:30px;color:rgba(255,255,255,0.75);"></ha-icon>
        </div>`),
      t: tpl(() => {
        const value = parseFloat(states[variables.temp_entity]?.state);
        const text = Number.isFinite(value) ? value.toFixed(1) : "—";
        return `<div style="font-size:40px;font-weight:800;line-height:1;color:rgba(255,255,255,0.92);">${text} °C</div>`;
      }),
      n: tpl(() => `<div style="font-size:18px;font-weight:700;letter-spacing:1px;opacity:0.5;text-transform:uppercase;">${variables.room}</div>`),
      h: tpl(() => {
        const raw = parseFloat(states[variables.hum_entity]?.state);
        let color = "rgba(255,255,255,0.90)";
        if (raw >= 55 && raw <= 65) color = "rgba(51,153,255,0.95)";
        if (raw > 65) color = "rgba(249,65,68,0.95)";
        const text = Number.isFinite(raw) ? `${raw.toFixed(0)}%` : "—";
        return `
          <div style="text-align:right;">
            <ha-icon icon="mdi:water-percent" style="width:18px;height:18px;color:${color};vertical-align:middle;"></ha-icon>
            <span style="font-size:22px;font-weight:700;margin-left:6px;color:${color};vertical-align:middle;">${text}</span>
          </div>`;
      }),
      graph: {
        card: {
          type: "custom:mini-graph-card",
          entities: [
            { entity: c.temp_entity, color: "rgba(255,255,255,0.55)" },
            { entity: c.hum_entity, color: "rgba(51,153,255,0.65)", y_axis: "secondary" },
          ],
          height: 80,
          hours_to_show: Number(c.hours_to_show ?? 24),
          line_width: 2,
          show: { name: false, icon: false, state: false, legend: false, points: true, fill: false },
          card_mod: {
            style: `ha-card { height: 86px; border: none; background: transparent; box-shadow: none; border-radius: 38px; }
              ha-card:after { content: ""; position: absolute; inset: 0;
                background: linear-gradient(to right, rgba(0,0,0,0.10) 0%, rgba(0,0,0,0.35) 35%, rgba(0,0,0,0.65) 100%); }`,
          },
        },
      },
    },
    styles: {
      card: [
        { height: "86px" }, { padding: "14px" }, { "border-radius": "38px" }, { border: "none" },
        { overflow: "hidden" }, { position: "relative" }, { "box-shadow": "0px 8px 18px rgba(0,0,0,0.35)" },
        { background: "linear-gradient(90deg, rgba(92,93,102,0.55) 0%, rgba(45,46,56,0.45) 45%, rgba(10,10,12,0.85) 100%)" },
      ],
      grid: [
        { "grid-template-areas": '"i t h" "i n h"' }, { "grid-template-columns": "86px 1fr min-content" },
        { "grid-template-rows": "min-content min-content" }, { "column-gap": "10px" },
      ],
      custom_fields: {
        graph: [{ position: "absolute" }, { left: "0" }, { top: "0" }, { width: "100%" }, { height: "100%" },
          { "pointer-events": "none" }, { "z-index": "0" }],
        i: [{ "justify-self": "start" }, { "align-self": "center" }, { "z-index": "1" }],
        t: [{ "justify-self": "start" }, { "align-self": "end" }, { "margin-top": "2px" }, { "z-index": "1" }],
        n: [{ "justify-self": "start" }, { "align-self": "start" }, { "margin-top": "2px" }, { "z-index": "1" }],
        h: [{ "justify-self": "end" }, { "align-self": "center" }, { "margin-right": "6px" }, { "z-index": "1" }],
      },
    },
  });

  // ---------------------------------------------------------------- water leak

  const waterleak = (c) => ({
    entity: c.entity,
    variables: {
      entity: c.entity,
      location: c.location ? escapeHtml(c.location) : null,
      battery_entity: c.battery_entity ?? null,
      leak_text: escapeHtml(c.leak_text || "LECK"),
      ok_text: escapeHtml(c.ok_text || "OK"),
    },
    triggers_update: [c.entity, c.battery_entity].filter(Boolean),
    show_icon: false,
    show_name: false,
    show_label: false,
    tap_action: { action: "more-info" },
    custom_fields: {
      status_icon: tpl(() => {
        const leak = states[variables.entity]?.state === "on";
        return `<ha-icon icon="${leak ? "mdi:water-alert" : "mdi:water-check"}" style="width:38px;height:38px;color:${leak ? "#EE4E4E" : "#4CAF50"};display:block;"></ha-icon>`;
      }),
      status_text: tpl(() => {
        const leak = states[variables.entity]?.state === "on";
        return `<span style="color:${leak ? "#EE4E4E" : "#4CAF50"};font-weight:700;">${leak ? variables.leak_text : variables.ok_text}</span>`;
      }),
      location_label: tpl(() => variables.location ??
        String(states[variables.entity]?.attributes?.friendly_name ?? variables.entity)
          .replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`)),
      battery: tpl(() => {
        if (!variables.battery_entity) return "";
        const raw = parseFloat(states[variables.battery_entity]?.state);
        if (isNaN(raw)) return '<span style="color:rgba(255,255,255,0.3);font-size:12px;">Bat n/a</span>';
        const color = raw <= 10 ? "#EE4E4E" : raw <= 25 ? "#ff9800" : "rgba(255,255,255,0.55)";
        const icon = raw <= 10 ? "mdi:battery-alert" : raw <= 25 ? "mdi:battery-low"
          : raw <= 50 ? "mdi:battery-medium" : raw <= 75 ? "mdi:battery-high" : "mdi:battery";
        return `<div style="display:flex;align-items:center;gap:4px;">
          <ha-icon icon="${icon}" style="width:16px;height:16px;color:${color};"></ha-icon>
          <span style="font-size:13px;color:${color};font-weight:600;">${Math.round(raw)}%</span></div>`;
      }),
      bar: tpl(() => {
        if (!variables.battery_entity) return "";
        const raw = parseFloat(states[variables.battery_entity]?.state);
        if (isNaN(raw)) return "";
        const color = raw <= 10 ? "#EE4E4E" : raw <= 25 ? "#ff9800" : "#4CAF50";
        return `<div style="width:100%;height:4px;background:rgba(255,255,255,0.10);border-radius:2px;overflow:hidden;">
          <div style="width:${raw}%;height:100%;background:${color};border-radius:2px;transition:width 0.3s ease;"></div></div>`;
      }),
    },
    styles: {
      card: [
        { padding: "16px 18px 14px 18px" }, { "border-radius": "12px" }, { "min-height": "90px" },
        { border: tpl(() => states[variables.entity]?.state === "on"
          ? "1px solid rgba(238,78,78,0.55)" : "1px solid rgba(255,255,255,0.10)") },
        { background: tpl(() => states[variables.entity]?.state === "on" ? "rgba(238,78,78,0.08)" : "#2f2f2f") },
        { "box-shadow": tpl(() => states[variables.entity]?.state === "on" ? "0 0 18px rgba(238,78,78,0.25)" : "none") },
      ],
      grid: [
        { "grid-template-areas": '"status_icon location_label battery" "status_icon status_text battery" "bar bar bar"' },
        { "grid-template-columns": "46px 1fr min-content" }, { "grid-template-rows": "min-content min-content 10px" },
        { "column-gap": "12px" }, { "row-gap": "2px" },
      ],
      custom_fields: {
        status_icon: [{ "grid-area": "status_icon" }, { "align-self": "center" }, { "justify-self": "start" }],
        status_text: [{ "grid-area": "status_text" }, { "align-self": "start" }, { "justify-self": "start" },
          { "font-size": "15px" }, { "line-height": "1.2" }],
        location_label: [{ "grid-area": "location_label" }, { "align-self": "end" }, { "justify-self": "start" },
          { "font-size": "15px" }, { "font-weight": "600" }, { color: "white" }, { "line-height": "1.2" }],
        battery: [{ "grid-area": "battery" }, { "align-self": "center" }, { "justify-self": "end" }],
        bar: [{ "grid-area": "bar" }, { "align-self": "end" }, { "justify-self": "stretch" }, { width: "100%" },
          { "margin-top": "6px" }],
      },
    },
  });

  // ---------------------------------------------------------------- appliance (washer, dryer)

  const appliance = (c) => {
    const toggles = c.entity.startsWith("switch.");
    const corner = [{ position: "absolute" }, { right: "18px" }, { "text-align": "right" },
      { color: "rgba(243,247,248,0.95)" }, { "z-index": "6" }];
    return {
      entity: c.entity,
      variables: {
        title: escapeHtml(c.name),
        state_entity: c.state_entity ?? null,
        phase_entity: c.phase_entity ?? null,
        finish_entity: c.finish_entity ?? null,
      },
      triggers_update: [c.entity, c.state_entity, c.phase_entity, c.finish_entity, c.power_entity].filter(Boolean),
      show_name: false,
      show_state: false,
      show_icon: true,
      icon: c.icon || "mdi:washing-machine",
      tap_action: { action: toggles ? "toggle" : "more-info" },
      hold_action: { action: "more-info" },
      custom_fields: {
        status: tpl(() => {
          const raw = states[variables.state_entity ?? entity.entity_id]?.state ?? "-";
          const map = { run: "Läuft", pause: "Pause", stop: "Stop" };
          return String(map[raw] ?? raw).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
        }),
        info_block: tpl(() => {
          if (!variables.state_entity || states[variables.state_entity]?.state !== "run") return "";
          const lines = [];
          if (variables.finish_entity) {
            const end = new Date(states[variables.finish_entity]?.state);
            const minutes = isNaN(end.getTime()) ? "-" : `${Math.max(0, Math.round((end.getTime() - Date.now()) / 60000))} min`;
            lines.push(`<div style="font-weight:600;">Restzeit: ${minutes}</div>`);
          }
          if (variables.phase_entity) {
            const map = {
              air_wash: "Luftwäsche", ai_rinse: "KI-Spülen", ai_spin: "KI-Schleudern", ai_wash: "KI-Waschen",
              cooling: "Abkühlen", delay_wash: "Verzögert", drying: "Trocknen", finish: "Fertig", none: "-",
              pre_wash: "Vorwäsche", rinse: "Spülen", spin: "Schleudern", wash: "Waschen",
              weight_sensing: "Gewichtserkennung", wrinkle_prevent: "Knitterschutz", freeze_protection: "Frostschutz",
            };
            const raw = states[variables.phase_entity]?.state ?? "";
            const phase = String(map[raw] ?? raw).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
            lines.push(`<div style="margin-top:6px;font-weight:600;">Vorgang: ${phase}</div>`);
          }
          return lines.join("");
        }),
        name_right: tpl(() => variables.title),
        ...(c.power_entity ? {
          graph: {
            card: {
              type: "custom:mini-graph-card",
              entities: [{ entity: c.power_entity }],
              hours_to_show: 6, points_per_hour: 6, height: 150, line_width: 2, line_color: "#8FD3FF",
              show: { graph: "line", fill: true, icon: false, name: false, labels: false, legend: false,
                extrema: false, state: false },
              card_mod: { style: `ha-card { background: transparent !important; box-shadow: none !important;
                border: none !important; padding: 0 !important; margin: 0 !important; }
                .graph { padding: 0 !important; margin: 0 !important; }` },
            },
          },
        } : {}),
      },
      styles: {
        card: [
          { height: "120px" }, { padding: "18px" }, { "border-radius": "22px" }, { position: "relative" },
          { overflow: "hidden" }, { border: "1px solid rgba(255,255,255,0.04)" },
          { background: "linear-gradient(135deg, rgba(43,44,44,1) 0%, rgba(61,71,77,1) 100%)" },
        ],
        grid: [{ "grid-template-areas": '"graph"' }, { "grid-template-columns": "1fr" }, { "grid-template-rows": "1fr" }],
        img_cell: [{ position: "absolute" }, { left: "18px" }, { top: "18px" }, { "z-index": "5" },
          { width: "60px" }, { height: "60px" }, { display: "flex" }, { "justify-content": "center" }],
        icon: [{ width: "56px" }, { height: "56px" }, { color: "rgba(243,247,248,0.96)" }],
        custom_fields: {
          graph: [{ position: "absolute" }, { left: "0" }, { bottom: "0" }, { width: "100%" }, { "z-index": "1" },
            { "pointer-events": "none" }],
          status: [{ position: "absolute" }, { left: "18px" }, { top: "82px" }, { width: "60px" },
            { "text-align": "center" }, { "font-size": "13px" }, { "font-weight": "700" }, { "z-index": "6" },
            { color: tpl(() => entity?.entity_id.startsWith("switch.") && entity.state === "on"
              ? "rgba(255, 215, 0, 0.95)" : "rgba(243,247,248,0.95)") }],
          info_block: [...corner, { top: "24px" }, { "font-size": "14px" }],
          name_right: [...corner, { bottom: "18px" }, { "font-size": "16px" }, { "font-weight": "700" }],
        },
      },
    };
  };

  // ---------------------------------------------------------------- energy tile

  const PERIODS = {
    day: { label: "Heute", hours: 24 },
    month: { label: "Monat", hours: 720, points: 0.03 },
    year: { label: "Jahr", hours: 8760, points: 0.003 },
  };

  const energyTile = (c) => {
    const period = PERIODS[c.period] ?? PERIODS.day;
    const graph = miniGraph(c.entity, "#8FD3FF", 80);
    graph.hours_to_show = period.hours;
    if (period.points) graph.points_per_hour = period.points;
    return {
      entity: c.entity,
      variables: { label: escapeHtml(c.label || period.label), pv_entity: c.pv_entity ?? null },
      triggers_update: [c.entity, c.pv_entity].filter(Boolean),
      show_icon: false,
      show_name: false,
      show_label: false,
      show_state: false,
      tap_action: { action: "more-info" },
      custom_fields: {
        val: tpl(() => {
          const value = parseFloat(entity.state);
          if (isNaN(value)) return "—";
          return value.toFixed(2) + '<span style="font-size:14px;font-weight:300;opacity:0.85;margin-left:3px;">kWh</span>';
        }),
        sub: tpl(() => {
          if (!variables.pv_entity) return "";
          const pv = parseFloat(states[variables.pv_entity]?.state);
          const total = parseFloat(entity.state);
          if (isNaN(pv) || isNaN(total) || total <= 0) return "☀️ —";
          return "☀️ " + ((pv / total) * 100).toFixed(0) + "%";
        }),
        name: tpl(() => variables.label),
        graph: { card: graph },
      },
      styles: {
        card: [{ padding: "18px" }, { height: "100px" }, { "border-radius": "12px" }, { position: "relative" },
          { overflow: "hidden" }, { background: "#2f2f2f" }],
        grid: [{ "grid-template-areas": '"val sub" "name name"' }, { "grid-template-columns": "1fr min-content" },
          { "grid-template-rows": "1fr auto" }, { "column-gap": "16px" }],
        custom_fields: {
          val: [{ "grid-area": "val" }, { "justify-self": "start" }, { "align-self": "end" }, { "font-size": "36px" },
            { "line-height": "36px" }, { "font-weight": "300" }, { color: "white" }, { "z-index": "1" }],
          sub: [{ "grid-area": "sub" }, { "justify-self": "end" }, { "align-self": "end" }, { "font-size": "13px" },
            { color: "rgba(255,255,255,0.6)" }, { "padding-bottom": "4px" }, { "z-index": "1" }, { "white-space": "nowrap" }],
          name: [{ "grid-area": "name" }, { "justify-self": "start" }, { "font-size": "14px" },
            { "letter-spacing": "0.08em" }, { "text-transform": "uppercase" }, { color: "rgba(255,255,255,0.6)" },
            { "padding-top": "4px" }, { "z-index": "1" }],
          graph: [{ position: "absolute" }, { left: "0" }, { bottom: "0" }, { width: "100%" }, { "z-index": "0" }],
        },
      },
    };
  };

  // ---------------------------------------------------------------- responsive helpers

  // Value per viewport width: phone (<=480px), tablet (<=1024px), desktop
  const r = (phone, tablet, desktop) =>
    `[[[ const w = window.innerWidth; return w <= 480 ? ${JSON.stringify(phone)} : w <= 1024 ? ${JSON.stringify(tablet)} : ${JSON.stringify(desktop)}; ]]]`;
  const pad = () => ({ padding: r("12px", "14px", "18px") });
  const tileHeight = () => ({ height: r("84px", "92px", "100px") });
  const iconSize = () => [{ width: r("30px", "40px", "50px") }, { height: r("30px", "40px", "50px") }];
  const threeCols = () => ({ "grid-template-columns": r("38px 1fr min-content", "46px 1fr min-content", "56px 1fr min-content") });
  const tile = (extra = []) => [pad(), tileHeight(), { "border-radius": "12px" }, { background: "#2f2f2f" },
    { position: "relative" }, { overflow: "hidden" }, ...extra];
  const layer = [{ position: "absolute" }, { left: "0" }, { bottom: "0" }, { width: "100%" }, { "z-index": "0" },
    { "pointer-events": "none" }];
  const cell = (area, extra = []) => [{ "grid-area": area }, { "justify-self": "start" }, { "z-index": "2" }, ...extra];
  const title = (size) => [{ color: "white" }, { "font-size": size }, { "font-weight": "600" },
    { "justify-self": "start" }, { "align-self": "center" }, { "z-index": "2" }];

  // ---------------------------------------------------------------- NAS header

  const nasHeader = (c) => ({
    entity: c.entity,
    name: c.name,
    variables: { icon: escapeHtml(c.icon || "mdi:nas") },
    show_icon: false,
    show_name: true,
    show_state: true,
    tap_action: { action: "more-info" },
    custom_fields: {
      bigicon: tpl(() => {
        const w = window.innerWidth;
        const size = w <= 480 ? 26 : w <= 1024 ? 32 : 40;
        return `<ha-icon icon="${variables.icon}" style="width:${size}px;height:${size}px;color:white;--mdc-icon-size:${size}px;"></ha-icon>`;
      }),
    },
    styles: {
      card: [pad(), { height: r("44px", "48px", "50px") }, { "border-radius": "12px" }, { background: "#2f2f2f" },
        { overflow: "hidden" }],
      grid: [{ "grid-template-areas": '"bigicon n s"' },
        { "grid-template-columns": r("42px 1fr min-content", "50px 1fr min-content", "60px 1fr min-content") },
        { "grid-template-rows": "1fr" }, { "column-gap": r("8px", "10px", "12px") }, { "align-items": "center" }],
      custom_fields: { bigicon: [{ "justify-self": "center" }, { "align-self": "center" }] },
      name: [...title(r("14px", "16px", "18px")), { "line-height": "1" }],
      state: [{ color: "white" }, { "font-size": r("14px", "16px", "20px") }, { "font-weight": "600" },
        { "justify-self": "end" }, { "align-self": "center" }, { "line-height": "1" }],
    },
  });

  // ---------------------------------------------------------------- NAS metric

  const nasMetric = (c) => {
    const color = tpl(() => {
      const value = parseFloat(entity.state);
      return !isNaN(value) && value > variables.warn ? "#EE4E4E" : "#8FD3FF";
    });
    return {
      entity: c.entity,
      name: c.name,
      icon: c.icon,
      variables: { warn: Number(c.warn_above ?? 80), sub: escapeHtml(c.sub_text) },
      show_icon: true,
      show_name: true,
      show_state: true,
      tap_action: { action: "more-info" },
      custom_fields: { sub: tpl(() => variables.sub), graph: { card: miniGraph(c.entity, color, 80) } },
      styles: {
        card: tile(),
        grid: [{ "grid-template-areas": '"i n s" "sub sub sub"' },
          { "grid-template-columns": r("36px 1fr min-content", "42px 1fr min-content", "48px 1fr min-content") },
          { "grid-template-rows": "min-content min-content" }, { "column-gap": r("8px", "10px", "12px") },
          { "row-gap": "4px" }],
        icon: [{ color: "white" }, { width: r("30px", "34px", "40px") }, { "z-index": "2" }],
        name: title(r("15px", "16px", "18px")),
        state: [{ "font-size": r("16px", "18px", "20px") }, { "font-weight": "600" }, { "align-self": "center" },
          { "justify-self": "end" }, { "z-index": "2" }, { color }],
        custom_fields: {
          sub: cell("sub", [{ color: "#aaaaaa" }, { "font-size": r("10px", "11px", "12px") }]),
          graph: layer,
        },
      },
    };
  };

  // ---------------------------------------------------------------- NAS disk (HDD and SSD)

  const nasDisk = (ssd) => (c) => {
    const limit = Number(c.temp_limit ?? (ssd ? 60 : 55));
    const temperatureColor = (normal) => tpl(() => {
      const value = parseFloat(states[variables.temp_entity]?.state);
      return !isNaN(value) && value > variables.limit ? "#EE4E4E" : variables.normal;
    }).replace("variables.normal", JSON.stringify(normal));
    const read = tpl(() => {
      const value = states[variables.temp_entity]?.state ?? "n/a";
      return `${value} °C`;
    });
    const details = tpl(() => {
      const get = (id) => String(states[id]?.state ?? "n/a").replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
      return `<b>Bad sectors:</b> ${get(variables.bad_entity)}<br><b>Model:</b> ${get(variables.model_entity)}<br><b>Serial:</b> ${get(variables.serial_entity)}`;
    });
    return {
      entity: c.temp_entity,
      name: c.label || (ssd ? "SSD" : "Disk"),
      icon: c.icon || (ssd ? "mdi:chip" : "mdi:harddisk"),
      variables: {
        temp_entity: c.temp_entity, bad_entity: c.bad_sectors_entity ?? null, model_entity: c.model_entity ?? null,
        serial_entity: c.serial_entity ?? null, limit, bad_limit: Number(c.bad_limit ?? (ssd ? 10 : 1)),
      },
      triggers_update: [c.temp_entity, c.bad_sectors_entity, c.model_entity, c.serial_entity].filter(Boolean),
      show_icon: true,
      show_name: true,
      show_state: true,
      tap_action: { action: "more-info" },
      state_display: read,
      custom_fields: { info: details, graph: { card: miniGraph(c.temp_entity, temperatureColor("#8FD3FF"), 80) } },
      styles: {
        card: ssd ? [pad(), { "min-height": r("84px", "92px", "100px") }, { "border-radius": "12px" },
          { background: "#2f2f2f" }, { position: "relative" }, { overflow: "hidden" }] : tile(),
        grid: [{ "grid-template-areas": '"i n s" "i info s"' }, threeCols(),
          { "grid-template-rows": "min-content min-content" }, { "column-gap": r("6px", "7px", "8px") },
          { "row-gap": "2px" }],
        icon: [...iconSize(), { "grid-area": "i" }, { "align-self": "start" }, { "justify-self": "start" },
          { "z-index": "2" },
          { color: tpl(() => Number(states[variables.bad_entity]?.state) >= variables.bad_limit ? "#EE4E4E" : "white") }],
        name: [...title(r("14px", "16px", "18px")), { "grid-area": "n" }, { "line-height": "1.1" }],
        state: [{ "grid-area": "s" }, { "font-size": r("18px", "24px", "32px") }, { "font-weight": "bold" },
          { "justify-self": "end" }, { "align-self": "center" }, { "z-index": "2" }, { color: temperatureColor("white") }],
        custom_fields: {
          info: cell("info", [{ "font-size": r("9px", "10px", "11px") }, { color: "#cccccc" },
            { "text-align": "left" }, { "line-height": r("1.2", "1.3", "1.4") }]),
          graph: layer,
        },
      },
    };
  };

  // ---------------------------------------------------------------- UniFi device

  const unifi = (c) => ({
    entity: c.entity,
    name: c.name,
    icon: c.icon || "mdi:access-point",
    variables: {
      status_entity: c.status_entity ?? null, uptime_entity: c.uptime_entity ?? null,
      cpu_entity: c.cpu_entity ?? null, update_entity: c.update_entity ?? null,
      mode: c.second_row === "uptime" ? "uptime" : "status",
    },
    triggers_update: [c.entity, c.status_entity, c.uptime_entity, c.cpu_entity, c.update_entity].filter(Boolean),
    show_icon: true,
    show_name: true,
    show_state: false,
    tap_action: { action: "more-info" },
    // Confirmation is bound to the hold action only, so a tap opens more-info directly
    hold_action: c.restart_entity ? {
      action: "call-service", service: "button.press", service_data: { entity_id: c.restart_entity },
      confirmation: { text: c.hold_text || `Restart ${c.name ?? "device"}?` },
    } : { action: "none" },
    custom_fields: {
      row2: tpl(() => {
        if (variables.mode === "uptime") {
          const boot = new Date(states[variables.uptime_entity]?.state ?? NaN);
          const days = Math.floor((Date.now() - boot.getTime()) / 86400000);
          return `<span style="color:white;font-weight:600;">Uptime (days) ${days >= 0 ? days : "n/a"}</span>`;
        }
        const value = variables.status_entity ? states[variables.status_entity]?.state ?? "unknown" : "n/a";
        const color = ["connected", "home", "on"].includes(value) ? "white" : "#EE4E4E";
        const text = String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
        return `<span style="color:${color};font-weight:600;">Status ${text}</span>`;
      }),
      metrics: tpl(() => {
        const update = states[variables.update_entity]?.state === "on";
        return `<span style="color:${update ? "#EE4E4E" : "white"};font-weight:600;">Update ${update ? "True" : "False"}</span>`;
      }),
      cpu: tpl(() => {
        const value = parseFloat(states[variables.cpu_entity]?.state);
        if (isNaN(value)) return "CPU n/a";
        return `<span style="color:${value > 80 ? "#EE4E4E" : "white"};font-weight:600;">CPU ${value.toFixed(0)}%</span>`;
      }),
      ...(c.graph_entity ? {
        graph: { card: { ...miniGraph(c.graph_entity, c.graph_color || "#8FD3FF", 80), hours_to_show: 12, points_per_hour: 2 } },
      } : {}),
    },
    styles: {
      card: tile(),
      grid: [{ "grid-template-areas": '"i n cpu" "i row2 cpu" "i metrics cpu"' }, threeCols(),
        { "grid-template-rows": "min-content min-content min-content" }, { "column-gap": r("8px", "10px", "12px") },
        { "row-gap": "2px" }],
      icon: [...iconSize(), { "grid-area": "i" }, { "align-self": "start" }, { "justify-self": "start" },
        { color: "white" }, { "z-index": "2" }],
      name: [...title(r("15px", "17px", "20px")), { "grid-area": "n" }],
      custom_fields: {
        row2: cell("row2", [{ "font-size": r("12px", "14px", "18px") }, { "line-height": "1.3" }]),
        metrics: cell("metrics", [{ "font-size": r("12px", "14px", "18px") }, { "line-height": "1.3" }]),
        cpu: [{ "grid-area": "cpu" }, { "font-size": r("14px", "16px", "18px") }, { "justify-self": "end" },
          { "align-self": "center" }, { "z-index": "2" }],
        graph: layer,
      },
    },
  });

  // ---------------------------------------------------------------- update overview and buttons

  const updateCount = () => tpl(() => Object.values(states)
    .filter((e) => e.entity_id.startsWith("update.") && e.state === "on").length);

  const updates = () => ({
    name: "HA Updates",
    icon: "mdi:home-assistant",
    triggers_update: "all",
    show_icon: true,
    show_name: true,
    show_state: true,
    tap_action: { action: "none" },
    state_display: updateCount(),
    custom_fields: {
      info: tpl(() => {
        const safe = (v) => String(v).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
        const list = Object.values(states).filter((e) => e.entity_id.startsWith("update.") && e.state === "on");
        if (!list.length) return "No updates pending";
        return list.map((e) => safe(`${e.attributes.friendly_name ?? e.entity_id}: ${e.attributes.installed_version ?? "—"} → ${e.attributes.latest_version ?? "—"}`)).join("<br>");
      }),
    },
    styles: {
      card: [pad(), { height: "auto" }, { "min-height": "100px" }, { "border-radius": "12px" }, { background: "#2f2f2f" }],
      grid: [{ "grid-template-areas": '"i n s" "i info info"' }, threeCols(),
        { "grid-template-rows": "min-content min-content" }, { "column-gap": "12px" }, { "row-gap": "6px" }],
      icon: [...iconSize(), { "grid-area": "i" }, { color: "white" }],
      name: [...title(r("15px", "17px", "20px")), { "grid-area": "n" }],
      state: [{ "grid-area": "s" }, { "font-size": r("16px", "18px", "22px") }, { "font-weight": "700" },
        { color: tpl(() => Object.values(states).some((e) => e.entity_id.startsWith("update.") && e.state === "on") ? "#EE4E4E" : "white") }],
      custom_fields: {
        info: cell("info", [{ color: "#cccccc" }, { "font-size": r("11px", "12px", "14px") }, { "line-height": "1.35" },
          { "text-align": "left" }]),
      },
    },
  });

  const ALLOWED_ACTIONS = /^[a-z0-9_]+\.[a-z0-9_]+$/;

  const actionButton = (c) => ({
    entity: c.entity,
    name: c.name || "Action",
    icon: c.icon || "mdi:restart",
    show_icon: true,
    show_name: true,
    show_state: false,
    ...(c.highlight_updates ? { triggers_update: "all" } : {}),
    tap_action: {
      action: "call-service",
      service: c.service,
      service_data: c.entity ? { entity_id: c.entity } : {},
      confirmation: { text: c.confirm_text || "Run this action now?" },
    },
    styles: {
      card: [{ height: r("64px", "72px", "80px") }, pad(), { "border-radius": "12px" }, { overflow: "hidden" },
        { border: "none" },
        { background: c.highlight_updates ? tpl(() => Object.values(states).some((e) => e.entity_id.startsWith("update.") && e.state === "on") ? "#1a3a1a" : "#2f2f2f") : "#2f2f2f" }],
      grid: [{ "grid-template-areas": '"i n"' }, { "grid-template-columns": r("38px 1fr", "46px 1fr", "56px 1fr") },
        { "grid-template-rows": "1fr" }, { "column-gap": r("8px", "10px", "12px") }, { "align-items": "center" }],
      img_cell: [{ "justify-content": "center" }, { "align-items": "center" }],
      icon: [{ width: r("28px", "34px", "40px") }, { height: r("28px", "34px", "40px") },
        { color: c.icon_color || "white" }],
      name: [{ "justify-self": "start" }, { "font-size": r("18px", "22px", "26px") }, { "font-weight": "400" },
        { color: "white" }, { "letter-spacing": "0.02em" }],
    },
  });

  // ---------------------------------------------------------------- generic status tile

  const statusTile = (c) => {
    const extra = [c.line1_entity, c.line2_entity].filter(Boolean);
    const color = tpl(() => {
      const value = parseFloat(entity?.state);
      return variables.warn !== null && value > variables.warn ? "#EE4E4E" : "white";
    });
    return {
      entity: c.entity,
      name: c.name,
      icon: c.icon,
      variables: {
        warn: c.warn_above ?? null,
        lines: [[escapeHtml(c.line1_label), c.line1_entity ?? null], [escapeHtml(c.line2_label), c.line2_entity ?? null]],
      },
      triggers_update: [c.entity, ...extra],
      show_icon: true,
      show_name: true,
      show_state: true,
      tap_action: { action: "more-info" },
      custom_fields: {
        info: tpl(() => variables.lines.filter((line) => line[1]).map(([label, id]) => {
          const state = states[id];
          const text = `${state?.state ?? "n/a"} ${state?.attributes?.unit_of_measurement ?? ""}`
            .replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
          return `<div><span style="font-weight:600;">${label ? label + ":" : ""}</span> <span style="color:#aaaaaa;">${text}</span></div>`;
        }).join("")),
        ...(c.graph ? {
          graph: { card: { ...miniGraph(c.entity, "#8FD3FF", 80), hours_to_show: 12, points_per_hour: 2 } },
        } : {}),
      },
      styles: {
        card: tile(),
        grid: [{ "grid-template-areas": '"i n s" "i info s"' }, threeCols(),
          { "grid-template-rows": "min-content min-content" }, { "column-gap": r("8px", "10px", "12px") },
          { "row-gap": "2px" }],
        icon: [...iconSize(), { "grid-area": "i" }, { "align-self": "start" }, { "justify-self": "start" },
          { color: "white" }, { "z-index": "2" }],
        name: [...title(r("15px", "17px", "20px")), { "grid-area": "n" }],
        state: [{ "grid-area": "s" }, { "font-size": r("14px", "16px", "18px") }, { "font-weight": "bold" },
          { "justify-self": "end" }, { "align-self": "center" }, { "z-index": "2" }, { color }],
        custom_fields: {
          info: cell("info", [{ "font-size": r("12px", "14px", "18px") }, { color: "white" }, { "line-height": "1.3" },
            { "text-align": "left" }]),
          graph: layer,
        },
      },
    };
  };

  // ---------------------------------------------------------------- card definitions

  const CARDS = [
    {
      type: "aw-climate-row-card",
      name: "AW Climate Row",
      description: "Temperature, humidity and humidity bar in one row",
      build: (c) => (c.variant === "gradient" ? climateGradient(c) : climateRow(c)),
      required: ["temp_entity", "hum_entity"],
      schema: [textField("name"), entityField("temp_entity", "sensor", true),
        entityField("hum_entity", "sensor", true), iconField("icon"), selectField("variant", ["bar", "gradient"])],
      stub: (hass) => ({ name: "Room", temp_entity: findEntity(hass, "sensor", "temperature"),
        hum_entity: findEntity(hass, "sensor", "humidity") }),
    },
    {
      type: "aw-sonos-player-card",
      name: "AW Sonos Player",
      description: "Media player with volume bar and controls",
      build: sonosPlayer,
      required: ["entity"],
      schema: [entityField("entity", "media_player", true), textField("speaker_name"), iconField("icon")],
      stub: (hass) => ({ entity: findEntity(hass, "media_player"), speaker_name: "Speaker" }),
    },
    {
      type: "aw-room-glow-card",
      name: "AW Room Glow",
      description: "Temperature and humidity with animated glow",
      build: roomGlow,
      required: ["temp_entity", "hum_entity"],
      schema: [textField("room_name"), entityField("temp_entity", "sensor", true),
        entityField("hum_entity", "sensor", true), boolField("animation")],
      stub: (hass) => ({ room_name: "Room", temp_entity: findEntity(hass, "sensor", "temperature"),
        hum_entity: findEntity(hass, "sensor", "humidity") }),
    },
    {
      type: "aw-room-graph-card",
      name: "AW Room Graph",
      description: "Large temperature value with history graph",
      build: roomGraph,
      required: ["temp_entity", "hum_entity"],
      schema: [textField("room_name"), entityField("temp_entity", "sensor", true),
        entityField("hum_entity", "sensor", true), numberField("hum_alert"), boolField("large")],
      stub: (hass) => ({ room_name: "Room", temp_entity: findEntity(hass, "sensor", "temperature"),
        hum_entity: findEntity(hass, "sensor", "humidity") }),
    },
    {
      type: "aw-door-indicator-card",
      name: "AW Door Indicator",
      description: "Compact door state pill",
      build: doorIndicator,
      required: ["entity"],
      schema: [entityField("entity", "binary_sensor", true), textField("name")],
      stub: (hass) => ({ entity: findEntity(hass, "binary_sensor", "door"), name: "Door" }),
    },
    {
      type: "aw-thermostat-card",
      name: "AW Thermostat",
      description: "Climate card with mode and temperature buttons",
      build: thermostat,
      required: ["entity"],
      schema: [entityField("entity", "climate", true), textField("name"),
        entityField("temp_entity", "sensor"), entityField("hum_entity", "sensor"),
        entityField("up_script", "script"), entityField("down_script", "script"), numberField("step")],
      stub: (hass) => ({ entity: findEntity(hass, "climate"), name: "Room" }),
    },
    {
      type: "aw-room-pill-card",
      name: "AW Room Pill",
      description: "Rounded temperature card with history graph",
      build: roomPill,
      required: ["temp_entity", "hum_entity"],
      schema: [textField("room_name"), entityField("temp_entity", "sensor", true),
        entityField("hum_entity", "sensor", true), numberField("hours_to_show")],
      stub: (hass) => ({ room_name: "Room", temp_entity: findEntity(hass, "sensor", "temperature"),
        hum_entity: findEntity(hass, "sensor", "humidity") }),
    },
    {
      type: "aw-waterleak-card",
      name: "AW Water Leak",
      description: "Leak state with battery level",
      build: waterleak,
      required: ["entity"],
      schema: [entityField("entity", "binary_sensor", true), textField("location"),
        entityField("battery_entity", "sensor"), textField("leak_text"), textField("ok_text")],
      stub: (hass) => ({ entity: findEntity(hass, "binary_sensor", "moisture"), location: "Room" }),
    },
    {
      type: "aw-appliance-card",
      name: "AW Appliance",
      description: "Washer or dryer with status and power graph",
      build: appliance,
      required: ["entity"],
      schema: [entityField("entity", ["switch", "sensor"], true), textField("name"), iconField("icon"),
        entityField("power_entity", "sensor"), entityField("state_entity", "sensor"),
        entityField("phase_entity", "sensor"), entityField("finish_entity", "sensor")],
      stub: (hass) => ({ entity: findEntity(hass, "switch"), name: "Washer" }),
    },
    {
      type: "aw-energy-card",
      name: "AW Energy",
      description: "Energy value with solar share",
      build: energyTile,
      required: ["entity"],
      schema: [entityField("entity", "sensor", true), entityField("pv_entity", "sensor"),
        selectField("period", ["day", "month", "year"]), textField("label")],
      stub: (hass) => ({ entity: findEntity(hass, "sensor", "energy"), period: "day" }),
    },
    {
      type: "aw-nas-header-card", name: "AW NAS Header", description: "Title row with icon and state",
      build: nasHeader, required: ["entity"],
      schema: [entityField("entity", "sensor", true), textField("name"), iconField("icon")],
      stub: (hass) => ({ entity: findEntity(hass, "sensor"), name: "NAS" }),
    },
    {
      type: "aw-nas-metric-card", name: "AW NAS Metric", description: "Value with history graph",
      build: nasMetric, required: ["entity"],
      schema: [entityField("entity", "sensor", true), textField("name"), iconField("icon"), textField("sub_text"),
        numberField("warn_above")],
      stub: (hass) => ({ entity: findEntity(hass, "sensor"), name: "CPU", icon: "mdi:nas" }),
    },
    {
      type: "aw-nas-disk-card", name: "AW NAS Disk", description: "Disk temperature, sectors, model, serial",
      build: nasDisk(false), required: ["temp_entity"],
      schema: [textField("label"), entityField("temp_entity", "sensor", true),
        entityField("bad_sectors_entity", "sensor"), entityField("model_entity", "sensor"),
        entityField("serial_entity", "sensor"), numberField("temp_limit"), numberField("bad_limit"), iconField("icon")],
      stub: (hass) => ({ label: "Disk 1", temp_entity: findEntity(hass, "sensor", "temperature") }),
    },
    {
      type: "aw-nas-ssd-card", name: "AW NAS SSD", description: "SSD variant with higher temperature limit",
      build: nasDisk(true), required: ["temp_entity"],
      schema: [textField("label"), entityField("temp_entity", "sensor", true),
        entityField("bad_sectors_entity", "sensor"), entityField("model_entity", "sensor"),
        entityField("serial_entity", "sensor"), numberField("temp_limit"), numberField("bad_limit"), iconField("icon")],
      stub: (hass) => ({ label: "SSD", temp_entity: findEntity(hass, "sensor", "temperature") }),
    },
    {
      type: "aw-unifi-card", name: "AW UniFi Device", description: "Status, CPU, update and restart on hold",
      build: unifi, required: ["entity"],
      schema: [entityField("entity", "sensor", true), textField("name"), iconField("icon"),
        entityField("status_entity", "sensor"), entityField("uptime_entity", "sensor"),
        entityField("cpu_entity", "sensor"), entityField("graph_entity", "sensor"),
        entityField("update_entity", ["update", "binary_sensor"]), entityField("restart_entity", "button"),
        selectField("second_row", ["status", "uptime"]), textField("hold_text")],
      stub: (hass) => ({ entity: findEntity(hass, "sensor"), name: "Access Point" }),
    },
    {
      type: "aw-updates-card", name: "AW Updates", description: "List of pending Home Assistant updates",
      build: updates, required: [], schema: [], stub: () => ({}),
    },
    {
      type: "aw-action-button-card", name: "AW Action Button", description: "Service button with confirmation",
      build: actionButton, required: ["service"],
      schema: [textField("name"), textField("service"), entityField("entity", ["input_button", "button", "script"]),
        iconField("icon"), textField("icon_color"), textField("confirm_text"), boolField("highlight_updates")],
      stub: () => ({ name: "Restart HA", service: "homeassistant.restart", confirm_text: "Restart Home Assistant now?" }),
    },
    {
      type: "aw-status-card", name: "AW Status", description: "State with up to two detail lines and graph",
      build: statusTile, required: ["entity"],
      schema: [entityField("entity", "sensor", true), textField("name"), iconField("icon"),
        textField("line1_label"), entityField("line1_entity", "sensor"), textField("line2_label"),
        entityField("line2_entity", "sensor"), numberField("warn_above"), boolField("graph")],
      stub: (hass) => ({ entity: findEntity(hass, "sensor"), name: "System", icon: "mdi:home-assistant" }),
    },
  ];

  // ---------------------------------------------------------------- wrapper and editor

  class AwBaseCard extends HTMLElement {
    setConfig(config) {
      const def = this.constructor.definition;
      for (const key of def.required) {
        if (!config[key]) throw new Error(`Missing required option: ${key}`);
      }
      for (const [key, value] of Object.entries(config)) {
        if ((key === "entity" || key.endsWith("_entity") || key.endsWith("_script")) && value && !ENTITY_ID.test(value)) {
          throw new Error(`Invalid entity id in option: ${key}`);
        }
      }
      if (config.service && !ALLOWED_ACTIONS.test(config.service)) {
        throw new Error("Invalid service name");
      }
      this._config = config;
      this._render();
    }

    set hass(hass) {
      this._hass = hass;
      if (this._card) this._card.hass = hass;
    }

    getCardSize() {
      return this._card?.getCardSize?.() ?? 2;
    }

    async _render() {
      if (!customElements.get("button-card")) {
        this.textContent = "AW Cards: button-card is not installed.";
        await customElements.whenDefined("button-card");
        this.textContent = "";
      }
      if (!this._card) {
        this._card = document.createElement("button-card");
        this.appendChild(this._card);
      }
      this._card.setConfig({ type: "custom:button-card", ...this.constructor.definition.build(this._config) });
      if (this._hass) this._card.hass = this._hass;
    }
  }

  class AwCardEditor extends HTMLElement {
    setConfig(config) {
      this._config = config;
      this._update();
    }

    set hass(hass) {
      this._hass = hass;
      this._update();
    }

    _update() {
      if (!this._hass || !this._config) return;
      if (!this._form) {
        this._form = document.createElement("ha-form");
        this._form.computeLabel = (field) => field.name;
        this._form.addEventListener("value-changed", (event) => {
          this.dispatchEvent(new CustomEvent("config-changed", {
            detail: { config: event.detail.value }, bubbles: true, composed: true,
          }));
        });
        this.appendChild(this._form);
      }
      this._form.hass = this._hass;
      this._form.schema = this.schema;
      this._form.data = this._config;
    }
  }

  window.customCards = window.customCards || [];
  for (const definition of CARDS) {
    const editorType = `${definition.type}-editor`;
    if (customElements.get(definition.type)) continue;

    customElements.define(editorType, class extends AwCardEditor {
      get schema() { return definition.schema; }
    });
    customElements.define(definition.type, class extends AwBaseCard {
      static definition = definition;
      static getConfigElement() { return document.createElement(editorType); }
      static getStubConfig(hass) { return definition.stub(hass); }
    });
    window.customCards.push({
      type: definition.type, name: definition.name, description: definition.description, preview: true,
    });
  }

  console.info(`AW Cards ${VERSION} loaded`);
})();
