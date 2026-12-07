/* @ds-bundle: {"format":4,"namespace":"Mentorled","components":[{"name":"Logo"},{"name":"Icon"},{"name":"Button"},{"name":"TextField"},{"name":"Select"},{"name":"Checkbox"},{"name":"SearchField"},{"name":"Badge"},{"name":"Chip"},{"name":"Avatar"},{"name":"ProgressBar"},{"name":"SprintSteps"},{"name":"ImageSlot"},{"name":"SprintCard"},{"name":"MentorCard"},{"name":"StatTile"},{"name":"TaskCard"},{"name":"Kanban"},{"name":"ArtefactCard"},{"name":"PingItem"},{"name":"StandupFeed"},{"name":"SprintHeader"},{"name":"Sidebar"},{"name":"Nav"},{"name":"Hero"},{"name":"FeatureCard"},{"name":"StepCard"},{"name":"FAQ"},{"name":"Footer"},{"name":"AppShell"},{"name":"PageHeader"},{"name":"Section"},{"name":"Metric"},{"name":"DataTable"},{"name":"Pagination"},{"name":"Tabs"},{"name":"BarChart"},{"name":"BarList"},{"name":"DonutChart"},{"name":"Sparkline"},{"name":"StatusBadge"},{"name":"SubmissionLink"},{"name":"EvaluationResult"},{"name":"Timeline"},{"name":"Dialog"},{"name":"Banner"},{"name":"EmptyState"},{"name":"Skeleton"},{"name":"IconButton"},{"name":"AnimatedIcon"},{"name":"Calendar"},{"name":"Agenda"},{"name":"WeekTrack"},{"name":"LineChart"},{"name":"WeekReport"}]} */
var __ml = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // g:react
  var require_react = __commonJS({
    "g:react"(exports, module) {
      module.exports = window.React;
    }
  });

  // ../out/project/components/src/index.jsx
  var src_exports = {};
  __export(src_exports, {
    Agenda: () => Agenda,
    AnimatedIcon: () => AnimatedIcon,
    AppShell: () => AppShell,
    ArtefactCard: () => ArtefactCard,
    Avatar: () => Avatar,
    AvatarGroup: () => AvatarGroup,
    Badge: () => Badge,
    Banner: () => Banner,
    BarChart: () => BarChart,
    BarList: () => BarList,
    Button: () => Button,
    Calendar: () => Calendar,
    Checkbox: () => Checkbox,
    Chip: () => Chip,
    DataTable: () => DataTable,
    Delta: () => Delta,
    Dialog: () => Dialog,
    DonutChart: () => DonutChart,
    EmptyState: () => EmptyState,
    EvaluationResult: () => EvaluationResult,
    FAQ: () => FAQ,
    FeatureCard: () => FeatureCard,
    Footer: () => Footer,
    Hero: () => Hero,
    Icon: () => Icon,
    IconButton: () => IconButton,
    ImageSlot: () => ImageSlot,
    Kanban: () => Kanban,
    LineChart: () => LineChart,
    Logo: () => Logo,
    MentorCard: () => MentorCard,
    Metric: () => Metric,
    Nav: () => Nav,
    PageHeader: () => PageHeader,
    Pagination: () => Pagination,
    PingItem: () => PingItem,
    ProgressBar: () => ProgressBar,
    ScoreBar: () => ScoreBar,
    SearchField: () => SearchField,
    Section: () => Section,
    Select: () => Select,
    Sidebar: () => Sidebar,
    Skeleton: () => Skeleton,
    Sparkline: () => Sparkline,
    SprintCard: () => SprintCard,
    SprintHeader: () => SprintHeader,
    SprintSteps: () => SprintSteps,
    StandupFeed: () => StandupFeed,
    StatTile: () => StatTile,
    StatusBadge: () => StatusBadge,
    StepCard: () => StepCard,
    SubmissionLink: () => SubmissionLink,
    Tabs: () => Tabs,
    TaskCard: () => TaskCard,
    TextField: () => TextField,
    Timeline: () => Timeline,
    WeekReport: () => WeekReport,
    WeekTrack: () => WeekTrack,
    animatedIconNames: () => animatedIconNames,
    detectSource: () => detectSource,
    iconNames: () => iconNames,
    statusNames: () => statusNames
  });

  // ../out/project/components/src/primitives.jsx
  var import_react = __toESM(require_react());
  var cx = (...a) => a.filter(Boolean).join(" ");
  var ICONS = {
    "arrow-right": "M5 12h14m-6-6 6 6-6 6",
    check: "M4 12l6 6L20 6",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    search: "M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM21 21l-4.3-4.3",
    home: "M3 12L12 4l9 8v8a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
    list: "M4 6h16M4 12h10M4 18h16",
    user: "M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zm6 10a8 8 0 0 0-20 0",
    briefcase: "M3 7h18v12H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
    message: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    grid: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
    calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    clipboard: "M8 5H6v15h12V5h-2M9 3h6v4H9zM9 13l2 2 4-4",
    users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5",
    flag: "M5 21V4h13l-2.5 4.5L18 13H5",
    target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01",
    trending: "M3 17l6-6 4 4 8-8M15 7h6v6",
    repeat: "M17 3l4 4-4 4M3 11V9a2 2 0 0 1 2-2h16M7 21l-4-4 4-4M21 13v2a2 2 0 0 1-2 2H3",
    activity: "M3 12h4l3-8 4 16 3-8h4",
    alert: "M12 3 2.5 20h19zM12 10v4M12 17h.01",
    shield: "M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z",
    chart: "M4 20V4M4 20h16M9 20v-7M14 20V8M19 20v-4",
    file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
    layers: "M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5",
    bell: "M6 16v-5a6 6 0 1 1 12 0v5l2 2H4zM10 21h4",
    mail: "M3 5h18v14H3zM3 6l9 7 9-7",
    external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
    download: "M12 4v12m-5-5 5 5 5-5M4 20h16",
    upload: "M12 20V8m-5 5 5-5 5 5M4 4h16",
    filter: "M3 5h18l-7 8v6l-4 2v-8z",
    x: "M6 6l12 12M18 6 6 18",
    "arrow-up": "M12 19V5m-6 6 6-6 6 6",
    "arrow-down": "M12 5v14m-6-6 6 6 6-6",
    "chevron-down": "M6 9l6 6 6-6",
    "chevron-up": "M6 15l6-6 6 6",
    "chevron-right": "M9 6l6 6-6 6",
    "chevron-left": "M15 6l-6 6 6 6",
    more: "M5 12h.01M12 12h.01M19 12h.01",
    sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    moon: "M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z",
    menu: "M4 6h16M4 12h16M4 18h16",
    play: "M7 4l12 8-12 8z",
    sort: "M8 4v16m0 0-3-3m3 3 3-3M16 20V4m0 0-3 3m3-3 3 3",
    code: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
    pen: "M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3",
    folder: "M3 6h6l2 2h10v11H3z",
    table: "M3 5h18v14H3zM3 10h18M3 15h18M9 5v14",
    link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
    zap: "M13 3 4 14h7l-1 7 9-11h-7z",
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
    "check-circle": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6",
    "x-circle": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6",
    settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
  };
  var iconNames = Object.keys(ICONS);
  function Icon({ name, size = 20, strokeWidth = 1.5, title, className, ...rest }) {
    const d = ICONS[name];
    if (!d) return null;
    return /* @__PURE__ */ import_react.default.createElement(
      "svg",
      {
        ...rest,
        className: cx("ml-icon", className),
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        role: title ? "img" : void 0,
        "aria-label": title,
        "aria-hidden": title ? void 0 : true
      },
      /* @__PURE__ */ import_react.default.createElement("path", { d })
    );
  }
  function Logo({ src, alt = "Mentorled", height = 28, className, ...rest }) {
    return /* @__PURE__ */ import_react.default.createElement("img", { ...rest, className: cx("ml-logo", className), src, alt, style: { height, ...rest.style || {} } });
  }
  function Button({ variant = "primary", size = "md", iconLeft, iconRight, loading = false, href, className, children, ...rest }) {
    const cls = cx("ml-btn", "ml-btn--" + variant, "ml-btn--" + size, loading && "is-loading", className);
    const isz = size === "sm" ? 16 : 18;
    const inner = /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, loading ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ml-spinner", "aria-hidden": "true", style: { width: isz, height: isz } }) : iconLeft ? /* @__PURE__ */ import_react.default.createElement(Icon, { name: iconLeft, size: isz }) : null, /* @__PURE__ */ import_react.default.createElement("span", null, children), iconRight ? /* @__PURE__ */ import_react.default.createElement(Icon, { name: iconRight, size: isz }) : null);
    if (href) return /* @__PURE__ */ import_react.default.createElement("a", { ...rest, href, className: cls }, inner);
    return /* @__PURE__ */ import_react.default.createElement("button", { type: "button", ...rest, disabled: rest.disabled || loading, "aria-busy": loading || void 0, className: cls }, inner);
  }
  var uid = 0;
  var useId = (given) => {
    const ref = import_react.default.useRef(null);
    if (ref.current === null) ref.current = given || "ml-f" + ++uid;
    return given || ref.current;
  };
  function FieldShell({ id, label, help, error, children }) {
    return /* @__PURE__ */ import_react.default.createElement("div", { className: cx("ml-field", error && "is-error") }, label ? /* @__PURE__ */ import_react.default.createElement("label", { className: "ml-field__label", htmlFor: id }, label) : null, children, error ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ml-field__help ml-field__help--error", id: id + "-msg" }, error) : help ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ml-field__help", id: id + "-msg" }, help) : null);
  }
  function TextField({ label, help, error, id, className, ...rest }) {
    const fid = useId(id);
    return /* @__PURE__ */ import_react.default.createElement(FieldShell, { id: fid, label, help, error }, /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        ...rest,
        id: fid,
        className: cx("ml-input", className),
        "aria-invalid": error ? true : void 0,
        "aria-describedby": error || help ? fid + "-msg" : void 0
      }
    ));
  }
  function Select({ label, help, error, id, options = [], className, children, ...rest }) {
    const fid = useId(id);
    return /* @__PURE__ */ import_react.default.createElement(FieldShell, { id: fid, label, help, error }, /* @__PURE__ */ import_react.default.createElement("select", { ...rest, id: fid, className: cx("ml-input ml-select", className), "aria-invalid": error ? true : void 0 }, children || options.map((o) => {
      const v = typeof o === "string" ? { value: o, label: o } : o;
      return /* @__PURE__ */ import_react.default.createElement("option", { key: v.value, value: v.value }, v.label);
    })));
  }
  function Checkbox({ label, className, children, ...rest }) {
    return /* @__PURE__ */ import_react.default.createElement("label", { className: cx("ml-check", className) }, /* @__PURE__ */ import_react.default.createElement("input", { type: "checkbox", ...rest }), /* @__PURE__ */ import_react.default.createElement("span", { className: "ml-check__box", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "check", size: 12, strokeWidth: 3 })), /* @__PURE__ */ import_react.default.createElement("span", null, label || children));
  }
  function SearchField({ className, label = "Search", ...rest }) {
    return /* @__PURE__ */ import_react.default.createElement("label", { className: cx("ml-search", className) }, /* @__PURE__ */ import_react.default.createElement(Icon, { name: "search", size: 16 }), /* @__PURE__ */ import_react.default.createElement("input", { type: "search", "aria-label": label, ...rest }));
  }
  function Badge({ tone = "neutral", dot = false, mono = false, className, children, ...rest }) {
    return /* @__PURE__ */ import_react.default.createElement("span", { ...rest, className: cx("ml-badge", "ml-badge--" + tone, mono && "ml-badge--mono", className) }, dot ? /* @__PURE__ */ import_react.default.createElement("i", { className: "ml-badge__dot", "aria-hidden": "true" }) : null, children);
  }
  function Chip({ selected = false, onClick, className, children, ...rest }) {
    if (onClick) {
      return /* @__PURE__ */ import_react.default.createElement("button", { type: "button", ...rest, onClick, "aria-pressed": selected, className: cx("ml-chip", selected && "is-selected", className) }, children);
    }
    return /* @__PURE__ */ import_react.default.createElement("span", { ...rest, className: cx("ml-chip", selected && "is-selected", className) }, children);
  }
  function Avatar({ initials, name, src, size = 32, tone = "neutral", className, ...rest }) {
    const text = initials || (name ? name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() : "");
    return /* @__PURE__ */ import_react.default.createElement(
      "span",
      {
        ...rest,
        className: cx("ml-avatar", "ml-avatar--" + tone, className),
        style: { width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.38)), ...rest.style || {} },
        title: name
      },
      src ? /* @__PURE__ */ import_react.default.createElement("img", { src, alt: name || "" }) : text
    );
  }
  function AvatarGroup({ className, children, ...rest }) {
    return /* @__PURE__ */ import_react.default.createElement("span", { ...rest, className: cx("ml-avatars", className) }, children);
  }
  function ProgressBar({ value = 0, max = 100, label, valueLabel, name, size = "md", className, ...rest }) {
    const pct2 = Math.max(0, Math.min(100, value / max * 100));
    return /* @__PURE__ */ import_react.default.createElement("div", { ...rest, className: cx("ml-progress", "ml-progress--" + size, className) }, label || valueLabel ? /* @__PURE__ */ import_react.default.createElement("div", { className: "ml-progress__head" }, /* @__PURE__ */ import_react.default.createElement("span", null, label), /* @__PURE__ */ import_react.default.createElement("span", { className: "ml-progress__value" }, valueLabel)) : null, /* @__PURE__ */ import_react.default.createElement("div", { className: "ml-progress__track", role: "progressbar", "aria-valuenow": value, "aria-valuemin": 0, "aria-valuemax": max, "aria-label": name || (typeof label === "string" ? label : "Progress") }, /* @__PURE__ */ import_react.default.createElement("i", { style: { width: pct2 + "%" } })));
  }
  function SprintSteps({ total = 6, current = 1, labels = [], className, ...rest }) {
    const steps = Array.from({ length: total }, (_, i) => i + 1);
    return /* @__PURE__ */ import_react.default.createElement("ol", { ...rest, className: cx("ml-steps", className), "aria-label": "Sprint " + current + " of " + total }, steps.map((n) => /* @__PURE__ */ import_react.default.createElement("li", { key: n, className: cx("ml-steps__step", n < current && "is-done", n === current && "is-now"), "aria-current": n === current ? "step" : void 0 }, /* @__PURE__ */ import_react.default.createElement("i", { "aria-hidden": "true" }), /* @__PURE__ */ import_react.default.createElement("span", { className: "ml-steps__n" }, String(n).padStart(2, "0")), labels[n - 1] ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ml-steps__label" }, labels[n - 1]) : null)));
  }
  function ImageSlot({ src, alt = "", label = "Image", note, ratio = "4 / 3", className, ...rest }) {
    return /* @__PURE__ */ import_react.default.createElement("figure", { ...rest, className: cx("ml-slot", !src && "is-empty", className), style: { aspectRatio: ratio, ...rest.style || {} } }, src ? /* @__PURE__ */ import_react.default.createElement("img", { src, alt }) : /* @__PURE__ */ import_react.default.createElement("figcaption", null, /* @__PURE__ */ import_react.default.createElement("span", { className: "ml-slot__label" }, label), note ? /* @__PURE__ */ import_react.default.createElement("span", { className: "ml-slot__note" }, note) : null));
  }

  // ../out/project/components/src/product.jsx
  var import_react2 = __toESM(require_react());
  function SprintCard({ kicker, title, id, description, progress, progressLabel, meta, members = [], action, className, ...rest }) {
    return /* @__PURE__ */ import_react2.default.createElement("article", { ...rest, className: cx("ml-card ml-sprintcard", className) }, /* @__PURE__ */ import_react2.default.createElement("header", { className: "ml-sprintcard__top" }, /* @__PURE__ */ import_react2.default.createElement("div", null, kicker ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-kicker" }, kicker) : null, /* @__PURE__ */ import_react2.default.createElement("h3", { className: "ml-card__title" }, title)), id ? /* @__PURE__ */ import_react2.default.createElement(Badge, { tone: "solid", mono: true }, id) : null), description ? /* @__PURE__ */ import_react2.default.createElement("p", { className: "ml-card__text" }, description) : null, typeof progress === "number" ? /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement(ProgressBar, { value: progress, size: "sm", label: title + " progress", className: "ml-progress--bare" }), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-sprintcard__meta" }, /* @__PURE__ */ import_react2.default.createElement("span", null, progressLabel), /* @__PURE__ */ import_react2.default.createElement("span", null, meta))) : null, members.length || action ? /* @__PURE__ */ import_react2.default.createElement("footer", { className: "ml-sprintcard__foot" }, /* @__PURE__ */ import_react2.default.createElement(AvatarGroup, null, members.map((m) => /* @__PURE__ */ import_react2.default.createElement(Avatar, { key: m.initials || m.name, size: 28, ...m }))), action) : null);
  }
  function MentorCard({ name, role, initials, src, skills = [], meta, slots = [], onSelectSlot, className, ...rest }) {
    return /* @__PURE__ */ import_react2.default.createElement("article", { ...rest, className: cx("ml-card ml-mentor", className) }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-mentor__top" }, /* @__PURE__ */ import_react2.default.createElement(Avatar, { name, initials, src, size: 48, tone: "brand" }), /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-mentor__name" }, name), role ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-mentor__role" }, role) : null, meta ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-mentor__meta" }, meta) : null)), skills.length ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-tags" }, skills.map((s) => /* @__PURE__ */ import_react2.default.createElement(Badge, { key: s }, s))) : null, slots.length ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-mentor__slots", role: "group", "aria-label": "Book a session with " + name }, slots.map((s) => /* @__PURE__ */ import_react2.default.createElement("button", { type: "button", key: s, className: "ml-slotbtn", onClick: onSelectSlot ? () => onSelectSlot(s) : void 0 }, s))) : null);
  }
  function StatTile({ label, value, note, tone = "default", className, ...rest }) {
    return /* @__PURE__ */ import_react2.default.createElement("div", { ...rest, className: cx("ml-stat", tone === "inverse" && "ml-stat--inverse", className) }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-stat__label" }, label), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-stat__value" }, value), note ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-stat__note" }, note) : null);
  }
  function TaskCard({ id, title, tags = [], assignee, className, ...rest }) {
    return /* @__PURE__ */ import_react2.default.createElement("article", { ...rest, className: cx("ml-task", className) }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-task__id" }, id), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-task__title" }, title), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-task__row" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-tags ml-tags--tight" }, tags.map((t) => {
      const tag = typeof t === "string" ? { label: t } : t;
      return /* @__PURE__ */ import_react2.default.createElement(Badge, { key: tag.label, tone: tag.tone || "neutral" }, tag.label);
    })), assignee ? /* @__PURE__ */ import_react2.default.createElement(Avatar, { size: 22, ...assignee }) : null));
  }
  function Kanban({ columns = [], className, ...rest }) {
    return /* @__PURE__ */ import_react2.default.createElement("div", { ...rest, className: cx("ml-kanban", className), style: { gridTemplateColumns: "repeat(" + columns.length + ", minmax(0, 1fr))", ...rest.style || {} } }, columns.map((c) => /* @__PURE__ */ import_react2.default.createElement("section", { className: "ml-kanban__col", key: c.name, "aria-label": c.name }, /* @__PURE__ */ import_react2.default.createElement("header", { className: "ml-kanban__head" }, /* @__PURE__ */ import_react2.default.createElement("h4", null, c.name), /* @__PURE__ */ import_react2.default.createElement("span", { className: "ml-kanban__n" }, c.count != null ? c.count : c.tasks.length)), c.tasks.map((t) => /* @__PURE__ */ import_react2.default.createElement(TaskCard, { key: t.id, ...t })))));
  }
  function ArtefactCard({ sprint, title, role, src, alt, className, ...rest }) {
    return /* @__PURE__ */ import_react2.default.createElement("article", { ...rest, className: cx("ml-card ml-artefact", className) }, /* @__PURE__ */ import_react2.default.createElement(ImageSlot, { src, alt: alt || title, label: "Artefact preview", ratio: "3 / 2" }), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-artefact__body" }, sprint ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-mono-sm" }, sprint) : null, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-artefact__title" }, title), role ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-artefact__role" }, role) : null));
  }
  function PingItem({ name, role, text, time, initials, src, className, ...rest }) {
    return /* @__PURE__ */ import_react2.default.createElement("div", { ...rest, className: cx("ml-ping", className) }, /* @__PURE__ */ import_react2.default.createElement(Avatar, { name, initials, src, size: 36 }), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-ping__body" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-ping__top" }, /* @__PURE__ */ import_react2.default.createElement("span", { className: "ml-ping__name" }, name), role ? /* @__PURE__ */ import_react2.default.createElement("span", { className: "ml-ping__role" }, role) : null), /* @__PURE__ */ import_react2.default.createElement("p", { className: "ml-ping__text" }, text), time ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-mono-sm" }, time) : null));
  }
  function StandupFeed({ title = "Today's standup", meta, messages = [], onSend, placeholder = "What did you ship today?", sendLabel = "Send", className, ...rest }) {
    const [draft, setDraft] = import_react2.default.useState("");
    const send = () => {
      const text = draft.trim();
      if (!text) return;
      if (onSend) onSend(text);
      setDraft("");
    };
    return /* @__PURE__ */ import_react2.default.createElement("section", { ...rest, className: cx("ml-card ml-standup", className) }, /* @__PURE__ */ import_react2.default.createElement("header", { className: "ml-panelhead" }, /* @__PURE__ */ import_react2.default.createElement("h3", null, title), meta ? /* @__PURE__ */ import_react2.default.createElement("span", { className: "ml-mono-sm" }, meta) : null), /* @__PURE__ */ import_react2.default.createElement("ul", { className: "ml-standup__list" }, messages.map((m, i) => /* @__PURE__ */ import_react2.default.createElement("li", { key: i, className: "ml-standup__msg" }, /* @__PURE__ */ import_react2.default.createElement(Avatar, { name: m.name, initials: m.initials, size: 32 }), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-ping__body" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-ping__top" }, /* @__PURE__ */ import_react2.default.createElement("span", { className: "ml-ping__name" }, m.name), /* @__PURE__ */ import_react2.default.createElement("span", { className: "ml-mono-sm" }, m.time)), /* @__PURE__ */ import_react2.default.createElement("p", { className: "ml-ping__text" }, m.text))))), onSend ? /* @__PURE__ */ import_react2.default.createElement("form", { className: "ml-standup__compose", onSubmit: (e) => {
      e.preventDefault();
      send();
    } }, /* @__PURE__ */ import_react2.default.createElement("input", { className: "ml-input", value: draft, onChange: (e) => setDraft(e.target.value), placeholder, "aria-label": placeholder }), /* @__PURE__ */ import_react2.default.createElement(Button, { type: "submit" }, sendLabel)) : null);
  }
  function SprintHeader({ kicker, title, tags = [], progress, progressLabel, action, className, ...rest }) {
    return /* @__PURE__ */ import_react2.default.createElement("header", { ...rest, className: cx("ml-card ml-sprinthead", className) }, /* @__PURE__ */ import_react2.default.createElement("div", null, kicker ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-kicker" }, kicker) : null, /* @__PURE__ */ import_react2.default.createElement("h2", { className: "ml-sprinthead__title" }, title), tags.length ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-tags" }, tags.map((t) => /* @__PURE__ */ import_react2.default.createElement(Badge, { key: t }, t))) : null), typeof progress === "number" ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-sprinthead__side" }, /* @__PURE__ */ import_react2.default.createElement(ProgressBar, { value: progress, label: title + " progress", className: "ml-progress--bare" }), progressLabel ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-mono-sm" }, progressLabel) : null) : action ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-sprinthead__side" }, action) : null);
  }
  function Sidebar({ logoSrc, cohort, items = [], active, onSelect, mentor, className, ...rest }) {
    return /* @__PURE__ */ import_react2.default.createElement("aside", { ...rest, className: cx("ml-side", className) }, logoSrc ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-side__brand" }, /* @__PURE__ */ import_react2.default.createElement(Logo, { src: logoSrc, height: 22 })) : null, cohort ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-side__cohort" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-side__kicker" }, cohort.kicker), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-side__name" }, cohort.name), typeof cohort.progress === "number" ? /* @__PURE__ */ import_react2.default.createElement(ProgressBar, { value: cohort.progress, size: "sm", label: "Sprint progress", className: "ml-progress--bare ml-progress--inverse" }) : null, cohort.meta ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-side__meta" }, cohort.meta.map((m) => /* @__PURE__ */ import_react2.default.createElement("span", { key: m }, m))) : null) : null, /* @__PURE__ */ import_react2.default.createElement("nav", { className: "ml-side__nav", "aria-label": "Dashboard" }, items.map((n) => /* @__PURE__ */ import_react2.default.createElement("button", { type: "button", key: n.id, className: active === n.id ? "is-active" : void 0, "aria-current": active === n.id ? "page" : void 0, onClick: onSelect ? () => onSelect(n.id) : void 0 }, n.icon ? /* @__PURE__ */ import_react2.default.createElement(Icon, { name: n.icon, size: 18 }) : null, n.label))), mentor ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-side__mentor" }, /* @__PURE__ */ import_react2.default.createElement(Avatar, { name: mentor.name, initials: mentor.initials, size: 36, tone: "brand" }), /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-side__label" }, mentor.label || "Your mentor"), /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-side__mname" }, mentor.name), mentor.role ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-side__role" }, mentor.role) : null, mentor.next ? /* @__PURE__ */ import_react2.default.createElement("div", { className: "ml-side__next" }, mentor.next) : null)) : null);
  }

  // ../out/project/components/src/marketing.jsx
  var import_react3 = __toESM(require_react());
  function Nav({ logoSrc, logoSrcDark, links = [], actions, sticky = true, className, ...rest }) {
    return /* @__PURE__ */ import_react3.default.createElement("header", { ...rest, className: cx("ml-nav", sticky && "ml-nav--sticky", className) }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-nav__inner" }, /* @__PURE__ */ import_react3.default.createElement("a", { className: "ml-nav__logo", href: "#" }, /* @__PURE__ */ import_react3.default.createElement(Logo, { src: logoSrc, height: 26, className: logoSrcDark ? "ml-logo-light" : void 0 }), logoSrcDark ? /* @__PURE__ */ import_react3.default.createElement(Logo, { src: logoSrcDark, height: 26, className: "ml-logo-dark" }) : null), /* @__PURE__ */ import_react3.default.createElement("nav", { className: "ml-nav__links", "aria-label": "Primary" }, links.map((l) => /* @__PURE__ */ import_react3.default.createElement("a", { key: l.label, href: l.href || "#" }, l.label))), actions ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-nav__cta" }, actions) : null));
  }
  function Hero({ eyebrow, title, roles = [], interval = 2200, lead, actions, media, className, ...rest }) {
    const [i, setI] = import_react3.default.useState(0);
    import_react3.default.useEffect(() => {
      if (roles.length < 2) return void 0;
      const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (still) return void 0;
      const t = setInterval(() => setI((x) => (x + 1) % roles.length), interval);
      return () => clearInterval(t);
    }, [roles.length, interval]);
    return /* @__PURE__ */ import_react3.default.createElement("section", { ...rest, className: cx("ml-hero", className) }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-hero__inner" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-hero__copy" }, eyebrow ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-eyebrow" }, eyebrow) : null, /* @__PURE__ */ import_react3.default.createElement("h1", { className: "ml-hero__title" }, title, roles.length ? /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, " ", /* @__PURE__ */ import_react3.default.createElement("span", { className: "ml-hero__roll", key: i }, roles[i])) : null), lead ? /* @__PURE__ */ import_react3.default.createElement("p", { className: "ml-lead" }, lead) : null, actions ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-hero__cta" }, actions) : null), media ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-hero__media" }, media) : null));
  }
  function FeatureCard({ media, title, action, className, children, ...rest }) {
    return /* @__PURE__ */ import_react3.default.createElement("article", { ...rest, className: cx("ml-card ml-feature", className) }, media ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-feature__media" }, media) : null, /* @__PURE__ */ import_react3.default.createElement("h3", { className: "ml-feature__title" }, title), /* @__PURE__ */ import_react3.default.createElement("p", { className: "ml-card__text" }, children), action);
  }
  function StepCard({ n, title, className, children, ...rest }) {
    return /* @__PURE__ */ import_react3.default.createElement("article", { ...rest, className: cx("ml-step", className) }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-step__n" }, n), /* @__PURE__ */ import_react3.default.createElement("h3", { className: "ml-step__title" }, title), /* @__PURE__ */ import_react3.default.createElement("p", { className: "ml-card__text" }, children));
  }
  function FAQ({ items = [], defaultOpen = 0, className, ...rest }) {
    const [open, setOpen] = import_react3.default.useState(defaultOpen);
    return /* @__PURE__ */ import_react3.default.createElement("div", { ...rest, className: cx("ml-faq", className) }, items.map((f, i) => {
      const isOpen = open === i;
      return /* @__PURE__ */ import_react3.default.createElement("div", { className: cx("ml-faq__item", isOpen && "is-open"), key: f.q }, /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "ml-faq__q", "aria-expanded": isOpen, "aria-controls": "ml-faq-a" + i, onClick: () => setOpen(isOpen ? -1 : i) }, /* @__PURE__ */ import_react3.default.createElement("span", null, f.q), /* @__PURE__ */ import_react3.default.createElement(Icon, { name: isOpen ? "minus" : "plus", size: 20, strokeWidth: 2 })), isOpen ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-faq__a", id: "ml-faq-a" + i }, f.a) : null);
    }));
  }
  function Footer({ logoSrc, tagline, columns = [], social = [], legal, locale, className, ...rest }) {
    return /* @__PURE__ */ import_react3.default.createElement("footer", { ...rest, className: cx("ml-footer", className) }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-footer__inner" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-footer__brand" }, logoSrc ? /* @__PURE__ */ import_react3.default.createElement(Logo, { src: logoSrc, height: 28 }) : null, tagline ? /* @__PURE__ */ import_react3.default.createElement("p", null, tagline) : null, social.length ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-footer__social" }, social.map((s) => /* @__PURE__ */ import_react3.default.createElement("a", { key: s.label, href: s.href || "#" }, s.label))) : null), /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-footer__cols", style: { gridTemplateColumns: "repeat(" + Math.max(1, columns.length) + ", minmax(0, 1fr))" } }, columns.map((c) => /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-footer__col", key: c.title }, /* @__PURE__ */ import_react3.default.createElement("h4", null, c.title), c.links.map((l) => {
      const link = typeof l === "string" ? { label: l } : l;
      return /* @__PURE__ */ import_react3.default.createElement("a", { key: link.label, href: link.href || "#" }, link.label);
    }))))), legal || locale ? /* @__PURE__ */ import_react3.default.createElement("div", { className: "ml-footer__bottom" }, /* @__PURE__ */ import_react3.default.createElement("span", null, legal), /* @__PURE__ */ import_react3.default.createElement("span", null, locale)) : null);
  }

  // ../out/project/components/src/platform.jsx
  var import_react4 = __toESM(require_react());
  var pct = (n, d) => d ? Math.round(n / d * 1e3) / 10 : 0;
  var fmt = (n) => typeof n === "number" ? n.toLocaleString("en-GB") : n;
  function IconButton({ icon, label, size = "md", badge, className, ...rest }) {
    return /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", ...rest, "aria-label": label, title: label, className: cx("ml-iconbtn", "ml-iconbtn--" + size, className) }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: icon, size: size === "sm" ? 16 : 20 }), badge ? /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-iconbtn__badge", "aria-hidden": "true" }) : null);
  }
  var ANIM = { loader: null, check: "check", live: null, bell: "bell", download: "download", refresh: "repeat", arrow: "arrow-right" };
  var animatedIconNames = Object.keys(ANIM);
  function AnimatedIcon({ name = "loader", size = 20, label, play = true, className, ...rest }) {
    const cls = cx("ml-anim", "ml-anim--" + name, play && "is-playing", className);
    const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
    if (name === "loader") return /* @__PURE__ */ import_react4.default.createElement("span", { ...rest, ...a11y, className: cls, style: { width: size, height: size } }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-spinner", style: { width: size, height: size } }));
    if (name === "live") return /* @__PURE__ */ import_react4.default.createElement("span", { ...rest, ...a11y, className: cls, style: { width: size, height: size } }, /* @__PURE__ */ import_react4.default.createElement("i", null), /* @__PURE__ */ import_react4.default.createElement("i", null));
    if (name === "check") {
      return /* @__PURE__ */ import_react4.default.createElement("span", { ...rest, ...a11y, className: cls, style: { width: size, height: size } }, /* @__PURE__ */ import_react4.default.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }, /* @__PURE__ */ import_react4.default.createElement("circle", { cx: "12", cy: "12", r: "9", pathLength: "1" }), /* @__PURE__ */ import_react4.default.createElement("path", { d: "M8 12l3 3 5-6", pathLength: "1" })));
    }
    return /* @__PURE__ */ import_react4.default.createElement("span", { ...rest, ...a11y, className: cls, style: { width: size, height: size } }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: ANIM[name], size }));
  }
  var STATUS = {
    applied: ["neutral", "Applied"],
    pending: ["warning", "Pending"],
    screening: ["info", "Screening"],
    in_review: ["info", "In review"],
    eligible: ["info", "Eligible"],
    shortlisted: ["info", "Shortlisted"],
    not_eligible: ["neutral", "Not eligible"],
    not_selected: ["neutral", "Not selected"],
    accepted: ["success", "Accepted"],
    rejected: ["danger", "Rejected"],
    active: ["success", "Active"],
    completed: ["neutral", "Completed"],
    microship: ["warning", "Microship"],
    draft: ["neutral", "Draft"],
    at_risk: ["danger", "At risk"],
    on_track: ["success", "On track"],
    watch: ["warning", "Watch"],
    submitted: ["info", "Submitted"],
    reviewed: ["success", "Reviewed"],
    due: ["warning", "Due"],
    late: ["danger", "Late"],
    missing: ["danger", "Missing"],
    upcoming: ["neutral", "Upcoming"]
  };
  var statusNames = Object.keys(STATUS);
  function StatusBadge({ status, label, ...rest }) {
    const s = STATUS[status] || ["neutral", String(status || "").replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())];
    return /* @__PURE__ */ import_react4.default.createElement(Badge, { ...rest, tone: s[0], dot: true }, label || s[1]);
  }
  function Tabs({ tabs = [], active, onChange, label = "Views", className, ...rest }) {
    return /* @__PURE__ */ import_react4.default.createElement("div", { ...rest, role: "tablist", "aria-label": label, className: cx("ml-tabs", className) }, tabs.map((t) => {
      const tab = typeof t === "string" ? { id: t, label: t } : t;
      const on = active === tab.id;
      return /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", role: "tab", key: tab.id, "aria-selected": on, tabIndex: on ? 0 : -1, className: cx("ml-tabs__tab", on && "is-active"), onClick: onChange ? () => onChange(tab.id) : void 0 }, tab.label, tab.count != null ? /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-tabs__n" }, fmt(tab.count)) : null);
    }));
  }
  function Banner({ tone = "info", title, action, floating = false, onClose, className, children, ...rest }) {
    const icon = { info: "info", success: "check-circle", warning: "alert", danger: "x-circle" }[tone] || "info";
    return /* @__PURE__ */ import_react4.default.createElement("div", { ...rest, role: tone === "danger" ? "alert" : "status", className: cx("ml-banner", "ml-banner--" + tone, floating && "ml-banner--floating", className) }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: icon, size: 20 }), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-banner__body" }, title ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-banner__title" }, title) : null, children ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-banner__text" }, children) : null), action, onClose ? /* @__PURE__ */ import_react4.default.createElement(IconButton, { icon: "x", label: "Dismiss", size: "sm", onClick: onClose }) : null);
  }
  function EmptyState({ icon = "search", title, action, className, children, ...rest }) {
    return /* @__PURE__ */ import_react4.default.createElement("div", { ...rest, className: cx("ml-empty", className) }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-empty__icon" }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: icon, size: 22 })), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-empty__title" }, title), children ? /* @__PURE__ */ import_react4.default.createElement("p", { className: "ml-empty__text" }, children) : null, action);
  }
  function Skeleton({ width = "100%", height = 14, lines = 1, className, ...rest }) {
    return /* @__PURE__ */ import_react4.default.createElement("span", { ...rest, "aria-hidden": "true", className: cx("ml-skel-wrap", className) }, Array.from({ length: lines }, (_, i) => /* @__PURE__ */ import_react4.default.createElement("span", { key: i, className: "ml-skel", style: { width: lines > 1 && i === lines - 1 ? "60%" : width, height } })));
  }
  function Pagination({ page = 1, pageCount = 1, onChange, summary, className, ...rest }) {
    const go = (p) => () => onChange && onChange(Math.max(1, Math.min(pageCount, p)));
    return /* @__PURE__ */ import_react4.default.createElement("nav", { ...rest, "aria-label": "Pagination", className: cx("ml-pager", className) }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-pager__sum" }, summary), /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-pager__ctl" }, /* @__PURE__ */ import_react4.default.createElement(IconButton, { icon: "chevron-left", label: "Previous page", size: "sm", disabled: page <= 1, onClick: go(page - 1) }), /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-pager__n" }, page, " / ", pageCount), /* @__PURE__ */ import_react4.default.createElement(IconButton, { icon: "chevron-right", label: "Next page", size: "sm", disabled: page >= pageCount, onClick: go(page + 1) })));
  }
  function PageHeader({ title, description, meta, actions, className, ...rest }) {
    return /* @__PURE__ */ import_react4.default.createElement("header", { ...rest, className: cx("ml-pagehead", className) }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-pagehead__text" }, /* @__PURE__ */ import_react4.default.createElement("h1", { className: "ml-pagehead__title" }, title), description ? /* @__PURE__ */ import_react4.default.createElement("p", { className: "ml-pagehead__desc" }, description) : null, meta ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-pagehead__meta" }, meta) : null), actions ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-pagehead__actions" }, actions) : null);
  }
  function Section({ title, description, action, flush = false, className, children, ...rest }) {
    return /* @__PURE__ */ import_react4.default.createElement("section", { ...rest, className: cx("ml-section", flush && "ml-section--flush", className) }, title || action ? /* @__PURE__ */ import_react4.default.createElement("header", { className: "ml-section__head" }, /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("h2", { className: "ml-section__title" }, title), description ? /* @__PURE__ */ import_react4.default.createElement("p", { className: "ml-section__desc" }, description) : null), action) : null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-section__body" }, children));
  }
  function Metric({ label, value, unit, note, delta, className, children, ...rest }) {
    return /* @__PURE__ */ import_react4.default.createElement("div", { ...rest, className: cx("ml-metric", className) }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-metric__label" }, label), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-metric__value" }, fmt(value), unit ? /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-metric__unit" }, unit) : null), delta ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-metric__delta" }, delta) : null, note ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-metric__note" }, note) : null, children ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-metric__extra" }, children) : null);
  }
  function AppShell({ logoSrc, logoSrcDark, nav = [], active, onSelect, user, theme, onToggleTheme, notifications = 0, search, product, contained = false, className, children, ...rest }) {
    const [open, setOpen] = import_react4.default.useState(false);
    const pick = (id) => () => {
      setOpen(false);
      if (onSelect) onSelect(id);
    };
    const logo = /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-app__logo" }, /* @__PURE__ */ import_react4.default.createElement("img", { className: "ml-app__logo-light", src: logoSrc, alt: "Mentorled" }), /* @__PURE__ */ import_react4.default.createElement("img", { className: "ml-app__logo-dark", src: logoSrcDark || logoSrc, alt: "Mentorled" }));
    const side = /* @__PURE__ */ import_react4.default.createElement("nav", { className: "ml-app__nav", "aria-label": "Main" }, nav.map((g, gi) => /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-app__group", key: g.title || gi }, g.title ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-app__grouptitle" }, g.title) : null, g.items.map((n) => /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", key: n.id, className: cx("ml-app__item", active === n.id && "is-active"), "aria-current": active === n.id ? "page" : void 0, onClick: pick(n.id) }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: n.icon, size: 18 }), /* @__PURE__ */ import_react4.default.createElement("span", null, n.label), n.count != null ? /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-app__count" }, fmt(n.count)) : null)))));
    return /* @__PURE__ */ import_react4.default.createElement("div", { ...rest, className: cx("ml-app", contained && "ml-app--contained", open && "is-open", className) }, /* @__PURE__ */ import_react4.default.createElement("aside", { className: "ml-app__side" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-app__brand" }, logo), side, product ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-app__product" }, product) : null), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-app__scrim", onClick: () => setOpen(false) }), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-app__main" }, /* @__PURE__ */ import_react4.default.createElement("header", { className: "ml-app__top" }, /* @__PURE__ */ import_react4.default.createElement(IconButton, { className: "ml-app__menu", icon: open ? "x" : "menu", label: open ? "Close menu" : "Open menu", onClick: () => setOpen(!open) }), /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-app__toplogo" }, logo), search ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-app__search" }, search) : /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-app__spacer" }), onToggleTheme ? /* @__PURE__ */ import_react4.default.createElement(IconButton, { icon: theme === "dark" ? "sun" : "moon", label: theme === "dark" ? "Switch to light theme" : "Switch to dark theme", onClick: onToggleTheme }) : null, /* @__PURE__ */ import_react4.default.createElement(IconButton, { icon: "bell", label: notifications ? notifications + " notifications" : "Notifications", badge: notifications > 0 }), user ? /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-app__user" }, /* @__PURE__ */ import_react4.default.createElement(Avatar, { name: user.name, size: 32, tone: "brand" }), /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-app__usertext" }, /* @__PURE__ */ import_react4.default.createElement("b", null, user.name), /* @__PURE__ */ import_react4.default.createElement("small", null, user.role))) : null), /* @__PURE__ */ import_react4.default.createElement("main", { className: "ml-app__content" }, children)));
  }
  function toCsv(columns, rows) {
    const esc = (v) => {
      const s = v == null ? "" : String(v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const cols = columns.filter((c) => c.export !== false && c.label);
    return [cols.map((c) => esc(c.label)).join(",")].concat(rows.map((r) => cols.map((c) => esc(typeof c.export === "function" ? c.export(r) : r[c.key])).join(","))).join("\n");
  }
  function DataTable({ columns = [], rows = [], rowKey = "id", title, search = true, searchPlaceholder = "Search", searchKeys, filters, toolbar, pageSize = 10, selectable = false, bulkActions, exportName, onExport, loading = false, empty, onRowClick, className, ...rest }) {
    const [q, setQ] = import_react4.default.useState("");
    const [sort, setSort] = import_react4.default.useState(null);
    const [page, setPage] = import_react4.default.useState(1);
    const [sel, setSel] = import_react4.default.useState({});
    const keyOf = (r) => typeof rowKey === "function" ? rowKey(r) : r[rowKey];
    const keys = searchKeys || columns.filter((c) => c.key).map((c) => c.key);
    const filtered = import_react4.default.useMemo(() => {
      const needle = q.trim().toLowerCase();
      let out = needle ? rows.filter((r) => keys.some((k) => String(r[k] == null ? "" : r[k]).toLowerCase().includes(needle))) : rows.slice();
      if (sort) {
        const col = columns.find((c) => c.key === sort.key);
        const val = (r) => col && col.sortValue ? col.sortValue(r) : r[sort.key];
        out.sort((a, b) => {
          const x = val(a), y = val(b);
          return (x > y ? 1 : x < y ? -1 : 0) * (sort.dir === "asc" ? 1 : -1);
        });
      }
      return out;
    }, [rows, q, sort]);
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const cur = Math.min(page, pageCount);
    const view = filtered.slice((cur - 1) * pageSize, cur * pageSize);
    const selKeys = Object.keys(sel).filter((k) => sel[k]);
    const allOn = view.length > 0 && view.every((r) => sel[keyOf(r)]);
    const toggleAll = () => {
      const n = Object.assign({}, sel);
      view.forEach((r) => {
        n[keyOf(r)] = !allOn;
      });
      setSel(n);
    };
    const doSort = (c) => () => setSort(sort && sort.key === c.key ? sort.dir === "asc" ? { key: c.key, dir: "desc" } : null : { key: c.key, dir: "asc" });
    const doExport = () => {
      const picked = selKeys.length ? filtered.filter((r) => sel[keyOf(r)]) : filtered;
      const csv = toCsv(columns, picked);
      if (onExport) return onExport(csv, picked);
      try {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        a.download = (exportName || "export") + ".csv";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (e) {
      }
      return void 0;
    };
    const first = filtered.length ? (cur - 1) * pageSize + 1 : 0;
    return /* @__PURE__ */ import_react4.default.createElement("div", { ...rest, className: cx("ml-table", className) }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-table__bar" }, title ? /* @__PURE__ */ import_react4.default.createElement("h3", { className: "ml-table__title" }, title, " ", loading ? null : /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-table__total" }, fmt(filtered.length))) : null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-table__tools" }, search ? /* @__PURE__ */ import_react4.default.createElement(SearchField, { placeholder: searchPlaceholder, label: searchPlaceholder, value: q, onChange: (e) => {
      setQ(e.target.value);
      setPage(1);
    } }) : null, toolbar, exportName || onExport ? /* @__PURE__ */ import_react4.default.createElement(Button, { variant: "secondary", size: "sm", iconLeft: "download", onClick: doExport }, selKeys.length ? "Export " + selKeys.length : "Export CSV") : null)), filters ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-table__filters" }, filters) : null, selectable && selKeys.length ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-table__bulk", role: "status" }, /* @__PURE__ */ import_react4.default.createElement("span", null, selKeys.length, " selected"), typeof bulkActions === "function" ? bulkActions(selKeys) : bulkActions, /* @__PURE__ */ import_react4.default.createElement(Button, { variant: "link", size: "sm", onClick: () => setSel({}) }, "Clear")) : null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-table__scroll" }, /* @__PURE__ */ import_react4.default.createElement("table", null, /* @__PURE__ */ import_react4.default.createElement("thead", null, /* @__PURE__ */ import_react4.default.createElement("tr", null, selectable ? /* @__PURE__ */ import_react4.default.createElement("th", { className: "ml-table__check" }, /* @__PURE__ */ import_react4.default.createElement("input", { type: "checkbox", "aria-label": "Select all on this page", checked: allOn, onChange: toggleAll })) : null, columns.map((c) => {
      const on = sort && sort.key === c.key;
      return /* @__PURE__ */ import_react4.default.createElement("th", { key: c.key || c.label, style: { width: c.width, textAlign: c.align }, "aria-sort": on ? sort.dir === "asc" ? "ascending" : "descending" : void 0 }, c.sortable ? /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", className: cx("ml-table__sort", on && "is-on"), onClick: doSort(c) }, c.label, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: on ? sort.dir === "asc" ? "chevron-up" : "chevron-down" : "sort", size: 14 })) : c.label);
    }))), /* @__PURE__ */ import_react4.default.createElement("tbody", null, loading ? Array.from({ length: Math.min(pageSize, 5) }, (_, i) => /* @__PURE__ */ import_react4.default.createElement("tr", { key: "s" + i, className: "is-loading" }, selectable ? /* @__PURE__ */ import_react4.default.createElement("td", null) : null, columns.map((c, j) => /* @__PURE__ */ import_react4.default.createElement("td", { key: j, "data-label": c.label, className: j === 0 ? "ml-table__lead" : void 0 }, /* @__PURE__ */ import_react4.default.createElement(Skeleton, { width: j === 0 ? "70%" : "50%" }))))) : view.map((r) => {
      const k = keyOf(r);
      return /* @__PURE__ */ import_react4.default.createElement("tr", { key: k, className: cx(sel[k] && "is-selected", onRowClick && "is-clickable"), onClick: onRowClick ? () => onRowClick(r) : void 0 }, selectable ? /* @__PURE__ */ import_react4.default.createElement("td", { className: "ml-table__check" }, /* @__PURE__ */ import_react4.default.createElement("input", { type: "checkbox", "aria-label": "Select row", checked: !!sel[k], onClick: (e) => e.stopPropagation(), onChange: () => setSel(Object.assign({}, sel, { [k]: !sel[k] })) })) : null, columns.map((c, j) => /* @__PURE__ */ import_react4.default.createElement("td", { key: c.key || j, "data-label": c.label, className: cx(j === 0 && "ml-table__lead", c.actions && "ml-table__actions"), style: { textAlign: c.align } }, c.render ? c.render(r) : r[c.key])));
    }))), !loading && !view.length ? empty || /* @__PURE__ */ import_react4.default.createElement(EmptyState, { title: "Nothing matches", icon: "search" }, "Try a different search or clear the filters.") : null), /* @__PURE__ */ import_react4.default.createElement(Pagination, { page: cur, pageCount, onChange: setPage, summary: loading ? "Loading" : filtered.length ? first + "–" + Math.min(cur * pageSize, filtered.length) + " of " + fmt(filtered.length) : "No rows" }));
  }
  var niceMax = (m) => {
    if (m <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(m)));
    const n = m / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
  };
  function BarChart({ data = [], series = [], height = 220, max, ticks = 4, format = fmt, label = "Bar chart", className, ...rest }) {
    const two = data.some((d) => d.value2 != null);
    const top = max || niceMax(Math.max.apply(null, data.map((d) => Math.max(d.value || 0, d.value2 || 0)).concat([1])));
    const lines = Array.from({ length: ticks + 1 }, (_, i) => top / ticks * (ticks - i));
    return /* @__PURE__ */ import_react4.default.createElement("figure", { ...rest, className: cx("ml-bars", className), role: "group", "aria-label": label }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-bars__plot", style: { height } }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-bars__grid", "aria-hidden": "true" }, lines.map((v) => /* @__PURE__ */ import_react4.default.createElement("div", { key: v }, /* @__PURE__ */ import_react4.default.createElement("span", null, format(v))))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-bars__cols" }, data.map((d) => /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-bars__col", key: d.label, tabIndex: 0, "aria-label": d.label + ": " + format(d.value) + (two ? " " + (series[0] || "") + ", " + format(d.value2 || 0) + " " + (series[1] || "") : "") }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-bars__pair" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-bars__bar", style: { height: (d.value || 0) / top * 100 + "%" } }, /* @__PURE__ */ import_react4.default.createElement("b", null, format(d.value))), two ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-bars__bar ml-bars__bar--2", style: { height: (d.value2 || 0) / top * 100 + "%" } }, /* @__PURE__ */ import_react4.default.createElement("b", null, format(d.value2 || 0))) : null))))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-bars__labels", "aria-hidden": "true" }, data.map((d) => /* @__PURE__ */ import_react4.default.createElement("span", { key: d.label }, d.label))), series.length ? /* @__PURE__ */ import_react4.default.createElement("figcaption", { className: "ml-legend" }, series.map((s, i) => /* @__PURE__ */ import_react4.default.createElement("span", { key: s }, /* @__PURE__ */ import_react4.default.createElement("i", { className: i ? "ml-legend__k ml-legend__k--2" : "ml-legend__k" }), s))) : null);
  }
  function BarList({ items = [], max, format = fmt, label = "Ranked list", className, ...rest }) {
    const top = max || Math.max.apply(null, items.map((i) => i.value).concat([1]));
    return /* @__PURE__ */ import_react4.default.createElement("ul", { ...rest, className: cx("ml-barlist", className), "aria-label": label }, items.map((it) => /* @__PURE__ */ import_react4.default.createElement("li", { key: it.label }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-barlist__label", title: it.label }, it.label), /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-barlist__track" }, /* @__PURE__ */ import_react4.default.createElement("i", { style: { width: it.value / top * 100 + "%" } })), /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-barlist__value" }, format(it.value)))));
  }
  var TONE = { success: "var(--success-mark)", info: "var(--info-mark)", warning: "var(--warning-mark)", danger: "var(--danger)", neutral: "var(--neutral-mark)", brand: "var(--chart-1)", ink: "var(--chart-2)" };
  function DonutChart({ segments = [], size = 168, thickness = 22, centerValue, centerLabel, label = "Breakdown", className, ...rest }) {
    const total = segments.reduce((a, s) => a + s.value, 0);
    const r = (size - thickness) / 2, c = 2 * Math.PI * r, gap = segments.length > 1 ? 3 : 0;
    let off = 0;
    return /* @__PURE__ */ import_react4.default.createElement("figure", { ...rest, className: cx("ml-donut", className), role: "group", "aria-label": label }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-donut__ring", style: { width: size, height: size } }, /* @__PURE__ */ import_react4.default.createElement("svg", { width: size, height: size, viewBox: "0 0 " + size + " " + size, "aria-hidden": "true" }, /* @__PURE__ */ import_react4.default.createElement("g", { transform: "rotate(-90 " + size / 2 + " " + size / 2 + ")" }, segments.map((s) => {
      const len = total ? s.value / total * c : 0;
      const el = /* @__PURE__ */ import_react4.default.createElement("circle", { key: s.label, cx: size / 2, cy: size / 2, r, fill: "none", stroke: TONE[s.tone] || TONE.neutral, strokeWidth: thickness, strokeDasharray: Math.max(0, len - gap) + " " + (c - Math.max(0, len - gap)), strokeDashoffset: -off });
      off += len;
      return el;
    }))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-donut__center" }, /* @__PURE__ */ import_react4.default.createElement("b", null, centerValue != null ? centerValue : fmt(total)), centerLabel ? /* @__PURE__ */ import_react4.default.createElement("span", null, centerLabel) : null)), /* @__PURE__ */ import_react4.default.createElement("table", { className: "ml-donut__legend" }, /* @__PURE__ */ import_react4.default.createElement("tbody", null, segments.map((s) => /* @__PURE__ */ import_react4.default.createElement("tr", { key: s.label }, /* @__PURE__ */ import_react4.default.createElement("th", { scope: "row" }, /* @__PURE__ */ import_react4.default.createElement("i", { style: { background: TONE[s.tone] || TONE.neutral } }), s.label), /* @__PURE__ */ import_react4.default.createElement("td", null, fmt(s.value)), /* @__PURE__ */ import_react4.default.createElement("td", null, pct(s.value, total), "%"))))));
  }
  function Sparkline({ values = [], width = 160, height = 40, label = "Trend", className, ...rest }) {
    const max = Math.max.apply(null, values.concat([1])), min = Math.min.apply(null, values.concat([0]));
    const pts = values.map((v, i) => [i / Math.max(1, values.length - 1) * (width - 4) + 2, height - 3 - (v - min) / (max - min || 1) * (height - 6)]);
    return /* @__PURE__ */ import_react4.default.createElement("svg", { ...rest, className: cx("ml-spark", className), width, height, viewBox: "0 0 " + width + " " + height, role: "img", "aria-label": label }, /* @__PURE__ */ import_react4.default.createElement("polyline", { points: pts.map((p) => p.join(",")).join(" "), fill: "none", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }), pts.length ? /* @__PURE__ */ import_react4.default.createElement("circle", { cx: pts[pts.length - 1][0], cy: pts[pts.length - 1][1], r: "3" }) : null);
  }
  function Dialog({ open = true, title, description, onClose, footer, size = "md", contained = false, className, children, ...rest }) {
    const ref = import_react4.default.useRef(null);
    import_react4.default.useEffect(() => {
      if (!open) return void 0;
      const onKey = (e) => {
        if (e.key === "Escape" && onClose) onClose();
      };
      document.addEventListener("keydown", onKey);
      if (ref.current) ref.current.focus();
      return () => document.removeEventListener("keydown", onKey);
    }, [open]);
    if (!open) return null;
    return /* @__PURE__ */ import_react4.default.createElement("div", { className: cx("ml-dialog__wrap", contained && "ml-dialog__wrap--contained") }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-dialog__scrim", onClick: onClose }), /* @__PURE__ */ import_react4.default.createElement("div", { ...rest, ref, tabIndex: -1, role: "dialog", "aria-modal": "true", "aria-label": typeof title === "string" ? title : void 0, className: cx("ml-dialog", "ml-dialog--" + size, className) }, /* @__PURE__ */ import_react4.default.createElement("header", { className: "ml-dialog__head" }, /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("h2", { className: "ml-dialog__title" }, title), description ? /* @__PURE__ */ import_react4.default.createElement("p", { className: "ml-dialog__desc" }, description) : null), onClose ? /* @__PURE__ */ import_react4.default.createElement(IconButton, { icon: "x", label: "Close", size: "sm", onClick: onClose }) : null), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-dialog__body" }, children), footer ? /* @__PURE__ */ import_react4.default.createElement("footer", { className: "ml-dialog__foot" }, footer) : null));
  }
  var SOURCES = [
    { id: "github", label: "GitHub", icon: "code", kind: "Repository", test: /(^|\.)github\.com$/ },
    { id: "figma", label: "Figma", icon: "pen", kind: "Design file", test: /(^|\.)figma\.com$/ },
    { id: "gsheet", label: "Google Sheets", icon: "table", kind: "Spreadsheet", test: /^docs\.google\.com$/, path: /^\/spreadsheets/ },
    { id: "gdoc", label: "Google Docs", icon: "file", kind: "Document", test: /^docs\.google\.com$/, path: /^\/document/ },
    { id: "gdrive", label: "Google Drive", icon: "folder", kind: "Folder or file", test: /^drive\.google\.com$/ }
  ];
  function detectSource(url) {
    try {
      const u = new URL(url);
      const host = u.hostname.replace(/^www\./, "");
      const s = SOURCES.find((x) => x.test.test(host) && (!x.path || x.path.test(u.pathname)));
      const path = u.pathname.replace(/\/$/, "");
      return Object.assign({ host, path }, s || { id: "link", label: host, icon: "link", kind: "Link" });
    } catch (e) {
      return { id: "invalid", label: "Not a link", icon: "alert", kind: "Invalid", host: "", path: "" };
    }
  }
  var ACCESS = { ok: null, private: ["warning", "No access"], broken: ["danger", "Not found"], unchecked: ["neutral", "Not checked"], invalid: ["danger", "Invalid link"] };
  function SubmissionLink({ url, title, access = "ok", compact = false, className, ...rest }) {
    const s = detectSource(url);
    const state = s.id === "invalid" ? "invalid" : access;
    const flag = ACCESS[state];
    const detail = s.id === "github" ? s.path.replace(/^\//, "") : s.id === "link" ? s.host + s.path : s.kind;
    if (compact) {
      return /* @__PURE__ */ import_react4.default.createElement("a", { ...rest, href: state === "invalid" ? void 0 : url, target: "_blank", rel: "noreferrer noopener", className: cx("ml-sublink ml-sublink--compact", "is-" + state, className), title: s.label + (flag ? " · " + flag[1] : "") }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: s.icon, size: 16 }), /* @__PURE__ */ import_react4.default.createElement("span", null, s.label));
    }
    return /* @__PURE__ */ import_react4.default.createElement("a", { ...rest, href: state === "invalid" ? void 0 : url, target: "_blank", rel: "noreferrer noopener", className: cx("ml-sublink", "is-" + state, className) }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-sublink__icon" }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: s.icon, size: 18 })), /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-sublink__text" }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-sublink__title" }, title || s.label), /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-sublink__meta" }, title ? s.label + " · " : "", detail)), flag ? /* @__PURE__ */ import_react4.default.createElement(Badge, { tone: flag[0] }, flag[1]) : null, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: "external", size: 16, className: "ml-sublink__go" }));
  }
  function ScoreBar({ label, value, max = 100, className, ...rest }) {
    return /* @__PURE__ */ import_react4.default.createElement("div", { ...rest, className: cx("ml-score", className) }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-score__head" }, /* @__PURE__ */ import_react4.default.createElement("span", null, label), /* @__PURE__ */ import_react4.default.createElement("b", null, value, /* @__PURE__ */ import_react4.default.createElement("small", null, " / ", max))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-score__track", role: "img", "aria-label": label + ": " + value + " of " + max }, /* @__PURE__ */ import_react4.default.createElement("i", { style: { width: Math.max(0, Math.min(100, value / max * 100)) + "%" } })));
  }
  function EvaluationResult({ score, max = 100, threshold, reviewMargin = 5, outcome, criteria = [], reasoning, recommendation, confidence, evaluator = "AI-assisted", className, children, ...rest }) {
    return /* @__PURE__ */ import_react4.default.createElement("div", { ...rest, className: cx("ml-eval", className) }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-eval__top" }, /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-eval__label" }, "Overall score"), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-eval__score" }, score, /* @__PURE__ */ import_react4.default.createElement("small", null, " / ", max)), threshold != null ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-eval__note" }, "Eligibility threshold: ", threshold) : null), outcome ? /* @__PURE__ */ import_react4.default.createElement(StatusBadge, { status: outcome }) : null), threshold != null && Math.abs(score - threshold) <= reviewMargin ? /* @__PURE__ */ import_react4.default.createElement(Banner, { tone: "warning", title: "Borderline: within " + reviewMargin + " points of the threshold" }, "Open the submissions before deciding. Borderline applications are never decided in a batch.") : null, criteria.length ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-eval__grid" }, criteria.map((c) => /* @__PURE__ */ import_react4.default.createElement(ScoreBar, { key: c.label, label: c.label, value: c.value, max: c.max || 100 }))) : null, reasoning ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-eval__block" }, /* @__PURE__ */ import_react4.default.createElement("h4", null, "Reasoning"), /* @__PURE__ */ import_react4.default.createElement("p", null, reasoning)) : null, children, recommendation ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-eval__rec" }, /* @__PURE__ */ import_react4.default.createElement("div", null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-eval__label" }, "Suggested decision"), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-eval__recval" }, recommendation)), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-eval__conf" }, evaluator, confidence != null ? " · " + confidence + "% confidence" : "", /* @__PURE__ */ import_react4.default.createElement("br", null), "A person makes the final decision.")) : null);
  }
  function Timeline({ items = [], className, ...rest }) {
    return /* @__PURE__ */ import_react4.default.createElement("ol", { ...rest, className: cx("ml-timeline", className) }, items.map((it, i) => /* @__PURE__ */ import_react4.default.createElement("li", { key: i, className: cx("ml-timeline__item", it.tone && "is-" + it.tone) }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-timeline__dot" }, /* @__PURE__ */ import_react4.default.createElement(Icon, { name: it.icon || "check", size: 14, strokeWidth: 2 })), /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-timeline__body" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-timeline__top" }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "ml-timeline__title" }, it.title), /* @__PURE__ */ import_react4.default.createElement("time", null, it.time)), it.body ? /* @__PURE__ */ import_react4.default.createElement("p", null, it.body) : null, it.meta ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "ml-timeline__meta" }, it.meta) : null))));
  }

  // ../out/project/components/src/learning.jsx
  var import_react5 = __toESM(require_react());
  var pad = (n) => String(n).padStart(2, "0");
  var iso = (y, m, d) => y + "-" + pad(m + 1) + "-" + pad(d);
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  function Calendar({ month, events = [], selected, onSelect, today, onMonthChange, legend = [], maxPerDay = 2, className, ...rest }) {
    const init = month || (today || "").slice(0, 7) || (/* @__PURE__ */ new Date()).toISOString().slice(0, 7);
    const [own, setOwn] = import_react5.default.useState(init);
    const ym = onMonthChange ? month || init : own;
    const y = parseInt(ym.slice(0, 4), 10), m = parseInt(ym.slice(5, 7), 10) - 1;
    const move = (d) => () => {
      const n = new Date(Date.UTC(y, m + d, 1));
      const next = n.getUTCFullYear() + "-" + pad(n.getUTCMonth() + 1);
      if (onMonthChange) onMonthChange(next);
      else setOwn(next);
    };
    const first = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
    const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < first; i++) cells.push(null);
    for (let d = 1; d <= count; d++) cells.push(d);
    while (cells.length % 7) cells.push(null);
    const byDay = {};
    events.forEach((e) => {
      (byDay[e.date] = byDay[e.date] || []).push(e);
    });
    return /* @__PURE__ */ import_react5.default.createElement("div", { ...rest, className: cx("ml-cal", className) }, /* @__PURE__ */ import_react5.default.createElement("div", { className: "ml-cal__head" }, /* @__PURE__ */ import_react5.default.createElement("h3", { className: "ml-cal__title" }, MONTHS[m], " ", y), /* @__PURE__ */ import_react5.default.createElement("span", { className: "ml-cal__nav" }, /* @__PURE__ */ import_react5.default.createElement(IconButton, { icon: "chevron-left", label: "Previous month", size: "sm", onClick: move(-1) }), /* @__PURE__ */ import_react5.default.createElement(IconButton, { icon: "chevron-right", label: "Next month", size: "sm", onClick: move(1) }))), /* @__PURE__ */ import_react5.default.createElement("div", { className: "ml-cal__grid", role: "grid", "aria-label": MONTHS[m] + " " + y }, DAYS.map((d) => /* @__PURE__ */ import_react5.default.createElement("div", { key: d, className: "ml-cal__dow", role: "columnheader" }, d)), cells.map((d, i) => {
      if (!d) return /* @__PURE__ */ import_react5.default.createElement("div", { key: "e" + i, className: "ml-cal__cell is-empty" });
      const key = iso(y, m, d), list = byDay[key] || [];
      return /* @__PURE__ */ import_react5.default.createElement(
        "button",
        {
          type: "button",
          key,
          className: cx("ml-cal__cell", key === today && "is-today", key === selected && "is-selected", i % 7 > 4 && "is-weekend"),
          "aria-pressed": key === selected,
          "aria-label": d + " " + MONTHS[m] + (list.length ? ", " + list.length + (list.length === 1 ? " activity" : " activities") : ""),
          onClick: onSelect ? () => onSelect(key) : void 0
        },
        /* @__PURE__ */ import_react5.default.createElement("span", { className: "ml-cal__num" }, d),
        /* @__PURE__ */ import_react5.default.createElement("span", { className: "ml-cal__events" }, list.slice(0, maxPerDay).map((e, j) => /* @__PURE__ */ import_react5.default.createElement("span", { key: j, className: cx("ml-cal__event", "is-" + (e.tone || "neutral")) }, /* @__PURE__ */ import_react5.default.createElement("i", null), e.title)), list.length > maxPerDay ? /* @__PURE__ */ import_react5.default.createElement("span", { className: "ml-cal__more" }, "+", list.length - maxPerDay, " more") : null),
        /* @__PURE__ */ import_react5.default.createElement("span", { className: "ml-cal__dots", "aria-hidden": "true" }, list.slice(0, 4).map((e, j) => /* @__PURE__ */ import_react5.default.createElement("i", { key: j, className: "is-" + (e.tone || "neutral") })))
      );
    })), legend.length ? /* @__PURE__ */ import_react5.default.createElement("div", { className: "ml-cal__legend" }, legend.map((l) => /* @__PURE__ */ import_react5.default.createElement("span", { key: l.label, className: "is-" + (l.tone || "neutral") }, /* @__PURE__ */ import_react5.default.createElement("i", null), l.label))) : null);
  }
  function Agenda({ title, items = [], empty = "Nothing scheduled.", className, ...rest }) {
    return /* @__PURE__ */ import_react5.default.createElement("div", { ...rest, className: cx("ml-agenda", className) }, title ? /* @__PURE__ */ import_react5.default.createElement("h3", { className: "ml-agenda__title" }, title) : null, items.length ? /* @__PURE__ */ import_react5.default.createElement("ol", { className: "ml-agenda__list" }, items.map((it, i) => /* @__PURE__ */ import_react5.default.createElement("li", { key: i, className: cx("ml-agenda__item", "is-" + (it.tone || "neutral"), it.done && "is-done") }, /* @__PURE__ */ import_react5.default.createElement("time", { className: "ml-agenda__time" }, it.time || "All day"), /* @__PURE__ */ import_react5.default.createElement("span", { className: "ml-agenda__bar", "aria-hidden": "true" }), /* @__PURE__ */ import_react5.default.createElement("div", { className: "ml-agenda__body" }, /* @__PURE__ */ import_react5.default.createElement("div", { className: "ml-agenda__name" }, it.title, it.done ? /* @__PURE__ */ import_react5.default.createElement(Icon, { name: "check", size: 14, strokeWidth: 2.5, title: "Done" }) : null), it.meta ? /* @__PURE__ */ import_react5.default.createElement("div", { className: "ml-agenda__meta" }, it.meta) : null), it.action))) : /* @__PURE__ */ import_react5.default.createElement("p", { className: "ml-agenda__empty" }, empty));
  }
  function WeekTrack({ weeks = [], current, selected, onSelect, label = "Programme weeks", className, ...rest }) {
    return /* @__PURE__ */ import_react5.default.createElement("ol", { ...rest, className: cx("ml-weeks", className), "aria-label": label }, weeks.map((w, i) => {
      const n = i + 1, state = n < current ? "done" : n === current ? "now" : "next";
      const v = w.value == null ? null : Math.max(0, Math.min(100, w.value));
      const inner = /* @__PURE__ */ import_react5.default.createElement(import_react5.default.Fragment, null, /* @__PURE__ */ import_react5.default.createElement("span", { className: "ml-weeks__bar", "aria-hidden": "true" }, /* @__PURE__ */ import_react5.default.createElement("i", { style: { height: (v || 0) + "%" } })), /* @__PURE__ */ import_react5.default.createElement("span", { className: "ml-weeks__n" }, "W", n), /* @__PURE__ */ import_react5.default.createElement("span", { className: "ml-weeks__v" }, v == null ? "–" : v + "%"));
      const cls = cx("ml-weeks__week", "is-" + state, w.flag && "is-flag", selected === n && "is-selected");
      const name = "Week " + n + (v == null ? ", not started" : ", " + v + "% complete") + (state === "now" ? ", current week" : "") + (w.flag ? ", " + w.flag : "");
      return /* @__PURE__ */ import_react5.default.createElement("li", { key: n }, onSelect ? /* @__PURE__ */ import_react5.default.createElement("button", { type: "button", className: cls, "aria-label": name, "aria-current": state === "now" ? "step" : void 0, onClick: () => onSelect(n) }, inner) : /* @__PURE__ */ import_react5.default.createElement("span", { className: cls, role: "img", "aria-label": name }, inner));
    }));
  }
  var LTONE = { brand: "var(--chart-1)", ink: "var(--chart-2)", info: "var(--info-mark)", warning: "var(--warning-mark)", danger: "var(--danger)", neutral: "var(--neutral-mark)" };
  function LineChart({ labels = [], series = [], height = 200, max, min = 0, ticks = 4, format = (n) => n, label = "Line chart", className, ...rest }) {
    const all = series.reduce((a, s) => a.concat(s.values.filter((v) => v != null)), []);
    const top = max != null ? max : Math.max.apply(null, all.concat([1]));
    const span = top - min || 1;
    const n = Math.max(1, labels.length - 1);
    const x = (i) => i / n * 100, yv = (v) => 100 - (v - min) / span * 100;
    const lines = Array.from({ length: ticks + 1 }, (_, i) => min + span / ticks * (ticks - i));
    return /* @__PURE__ */ import_react5.default.createElement("figure", { ...rest, className: cx("ml-line", className), role: "group", "aria-label": label }, /* @__PURE__ */ import_react5.default.createElement("div", { className: "ml-line__plot", style: { height } }, /* @__PURE__ */ import_react5.default.createElement("div", { className: "ml-bars__grid", "aria-hidden": "true" }, lines.map((v) => /* @__PURE__ */ import_react5.default.createElement("div", { key: v }, /* @__PURE__ */ import_react5.default.createElement("span", null, format(Math.round(v * 10) / 10))))), /* @__PURE__ */ import_react5.default.createElement("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" }, series.map((s, si) => /* @__PURE__ */ import_react5.default.createElement(
      "polyline",
      {
        key: s.name,
        fill: "none",
        stroke: LTONE[s.tone] || (si ? LTONE.ink : LTONE.brand),
        strokeWidth: "2",
        strokeLinejoin: "round",
        strokeLinecap: "round",
        vectorEffect: "non-scaling-stroke",
        strokeDasharray: s.dashed ? "5 4" : void 0,
        points: s.values.map((v, i) => v == null ? null : x(i) + "," + yv(v)).filter(Boolean).join(" ")
      }
    ))), series.map((s, si) => s.values.map((v, i) => v == null ? null : /* @__PURE__ */ import_react5.default.createElement(
      "span",
      {
        key: s.name + i,
        className: "ml-line__pt",
        tabIndex: 0,
        "aria-label": s.name + ", " + labels[i] + ": " + format(v),
        title: s.name + " · " + labels[i] + ": " + format(v),
        style: { left: x(i) + "%", top: yv(v) + "%", background: LTONE[s.tone] || (si ? LTONE.ink : LTONE.brand) }
      }
    )))), /* @__PURE__ */ import_react5.default.createElement("div", { className: "ml-line__labels", "aria-hidden": "true" }, labels.map((l) => /* @__PURE__ */ import_react5.default.createElement("span", { key: l }, l))), series.length > 1 ? /* @__PURE__ */ import_react5.default.createElement("figcaption", { className: "ml-legend" }, series.map((s, si) => /* @__PURE__ */ import_react5.default.createElement("span", { key: s.name }, /* @__PURE__ */ import_react5.default.createElement("i", { className: "ml-legend__k", style: { background: LTONE[s.tone] || (si ? LTONE.ink : LTONE.brand) } }), s.name))) : null);
  }
  function Delta({ value, dir, good, label, className, ...rest }) {
    const d = dir || (String(value).trim().charAt(0) === "-" || String(value).trim().charAt(0) === "−" ? "down" : /^[+]?0(\D|$)/.test(String(value).trim()) ? "flat" : "up");
    const ok = good != null ? good : d === "up";
    return /* @__PURE__ */ import_react5.default.createElement("span", { ...rest, className: cx("ml-delta", d === "flat" ? "is-flat" : ok ? "is-good" : "is-bad", className) }, d === "flat" ? /* @__PURE__ */ import_react5.default.createElement(Icon, { name: "minus", size: 14, strokeWidth: 2 }) : /* @__PURE__ */ import_react5.default.createElement(Icon, { name: d === "up" ? "arrow-up" : "arrow-down", size: 14, strokeWidth: 2 }), /* @__PURE__ */ import_react5.default.createElement("b", null, value), label ? /* @__PURE__ */ import_react5.default.createElement("span", null, label) : null);
  }
  function WeekReport({ week, range, status, summary, stats = [], note, author, action, className, children, ...rest }) {
    return /* @__PURE__ */ import_react5.default.createElement("article", { ...rest, className: cx("ml-report", className) }, /* @__PURE__ */ import_react5.default.createElement("header", { className: "ml-report__head" }, /* @__PURE__ */ import_react5.default.createElement("div", null, /* @__PURE__ */ import_react5.default.createElement("div", { className: "ml-report__week" }, "Week ", week, range ? /* @__PURE__ */ import_react5.default.createElement("span", null, " · ", range) : null), summary ? /* @__PURE__ */ import_react5.default.createElement("h3", { className: "ml-report__title" }, summary) : null), status ? /* @__PURE__ */ import_react5.default.createElement(StatusBadge, { status }) : null), stats.length ? /* @__PURE__ */ import_react5.default.createElement("dl", { className: "ml-report__stats" }, stats.map((s) => /* @__PURE__ */ import_react5.default.createElement("div", { key: s.label }, /* @__PURE__ */ import_react5.default.createElement("dt", null, s.label), /* @__PURE__ */ import_react5.default.createElement("dd", null, s.value, s.delta ? /* @__PURE__ */ import_react5.default.createElement(Delta, { value: s.delta, good: s.good }) : null)))) : null, children, note ? /* @__PURE__ */ import_react5.default.createElement("blockquote", { className: "ml-report__note" }, /* @__PURE__ */ import_react5.default.createElement("p", null, note), author ? /* @__PURE__ */ import_react5.default.createElement("footer", null, author) : null) : null, action ? /* @__PURE__ */ import_react5.default.createElement("footer", { className: "ml-report__foot" }, action) : null);
  }
  return __toCommonJS(src_exports);
})();

window.Mentorled = Object.assign(window.Mentorled || {}, __ml);
