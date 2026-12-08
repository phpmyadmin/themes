//#region src/js/ripple.js
var e = () => performance.now(), t = () => typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function n(e, t, n) {
	let r = Math.min(Math.sqrt(e * e + t * t), 300) * 1.1 + 5, i = 1.1 - r / 300 * .2;
	return Math.abs(r * (1 - 80 ** (-n / i)));
}
function r(e, t, n) {
	return n ? Math.max(0, e - t * .8) : e;
}
function i(e, t) {
	return Math.max(0, Math.min(e * .3, t));
}
var a = class {
	constructor(t, n, r) {
		this.r = t;
		let i = t.host.getBoundingClientRect();
		this.w = i.width, this.h = i.height, this.size = Math.max(this.w, this.h), this.downAt = e(), this.upAt = 0;
		let a = this.w / 2, o = this.h / 2;
		this.x0 = t.opts.center || n == null ? a : n - i.left, this.y0 = t.opts.center || r == null ? o : r - i.top, this.x1 = t.opts.recenters ? a : null, this.y1 = t.opts.recenters ? o : null, this.maxRadius = Math.max(...[
			[0, 0],
			[this.w, 0],
			[0, this.h],
			[this.w, this.h]
		].map(([e, t]) => Math.hypot(this.x0 - e, this.y0 - t))), this.container = document.createElement("span"), this.container.className = "v-ripple__wave-container", this.el = document.createElement("span"), this.el.className = "v-ripple__wave", this.container.appendChild(this.el), Object.assign(this.container.style, {
			top: (this.h - this.size) / 2 + "px",
			left: (this.w - this.size) / 2 + "px",
			width: this.size + "px",
			height: this.size + "px"
		});
	}
	get downSeconds() {
		return (e() - this.downAt) / 1e3;
	}
	get upSeconds() {
		return this.upAt ? (e() - this.upAt) / 1e3 : 0;
	}
	get radius() {
		return n(this.w, this.h, this.downSeconds);
	}
	get opacity() {
		return r(this.r.initialOpacity, this.upSeconds, !!this.upAt);
	}
	get done() {
		let e = Math.min(this.maxRadius, 300);
		return this.upAt ? this.opacity < .01 && this.radius >= e : !1;
	}
	draw() {
		let e = this.radius, t = Math.min(1, e / this.size * 2 / Math.SQRT2), n = this.x1 == null ? this.x0 : this.x0 + t * (this.x1 - this.x0), r = this.y1 == null ? this.y0 : this.y0 + t * (this.y1 - this.y0), i = e / (this.size / 2);
		this.el.style.opacity = this.opacity, this.container.style.transform = `translate3d(${n - this.w / 2}px, ${r - this.h / 2}px, 0)`, this.el.style.transform = `scale3d(${i}, ${i}, 1)`;
	}
}, o = class {
	constructor(e, t = {}) {
		this.host = e, this.opts = {
			center: !1,
			recenters: !1,
			circle: !1,
			holdDown: !1,
			...t
		}, this.waves = [], this.loop = this.loop.bind(this), this.root = document.createElement("span"), this.root.className = "v-ripple" + (this.opts.circle ? " v-ripple--circle" : ""), this.root.setAttribute("aria-hidden", "true"), this.bg = document.createElement("span"), this.bg.className = "v-ripple__bg", this.wavesEl = document.createElement("span"), this.wavesEl.className = "v-ripple__waves", this.root.append(this.bg, this.wavesEl), e.prepend(this.root), getComputedStyle(e).position === "static" && (e.style.position = "relative");
	}
	get initialOpacity() {
		let e = getComputedStyle(this.host);
		return (parseFloat(e.getPropertyValue("--v-ripple-alpha")) || .25) * (parseFloat(e.getPropertyValue("--v-ripple-alpha-scale")) || 1);
	}
	down(e, n) {
		if (this.opts.holdDown && this.waves.length) return;
		if (t()) {
			this.flash();
			return;
		}
		let r = new a(this, e, n);
		this.wavesEl.appendChild(r.container), this.waves.push(r), this.start();
	}
	up() {
		if (this.opts.holdDown) return;
		let t = e();
		for (let e of this.waves) e.upAt ||= t;
		this.start();
	}
	flash() {
		this.bg.style.transition = "none", this.bg.style.opacity = String(this.initialOpacity * .6), requestAnimationFrame(() => {
			this.bg.style.transition = "opacity 150ms linear", this.bg.style.opacity = "0";
		});
	}
	start() {
		this.running || (this.running = !0, this.root.classList.add("is-animating"), requestAnimationFrame(this.loop));
	}
	loop() {
		let e = 0;
		for (let t of [...this.waves]) t.draw(), e = Math.max(e, i(t.upSeconds, t.opacity)), t.done && (t.container.remove(), this.waves.splice(this.waves.indexOf(t), 1));
		this.bg.style.opacity = String(e);
		let t = this.waves.length > 0 && this.waves.every((e) => !e.upAt && e.radius >= Math.min(e.maxRadius, 300));
		if (this.waves.length && !t) {
			requestAnimationFrame(this.loop);
			return;
		}
		this.running = !1, this.waves.length || (this.bg.style.opacity = "0", this.root.classList.remove("is-animating"));
	}
	set holdDown(e) {
		this.opts.holdDown = !1, e ? (this.down(null, null), this.opts.holdDown = !0) : this.up();
	}
	destroy() {
		this.root.remove(), this.waves = [];
	}
}, s = /* @__PURE__ */ new WeakMap();
function c(e, t = {}, n = e) {
	if (s.has(e)) return s.get(e).detach;
	let r = new o(e, t), i = () => n.disabled || n.getAttribute("aria-disabled") === "true" || e.hasAttribute("data-v-noink"), a = (e) => {
		e.button === 0 && !i() && (r.down(e.clientX, e.clientY), n.classList.add("is-pressed"));
	}, c = () => {
		r.up(), n.classList.remove("is-pressed");
	}, l = (e) => {
		i() || e.repeat || (e.key === "Enter" ? (r.down(null, null), setTimeout(() => r.up(), 1)) : e.key === " " && (r.down(null, null), n.classList.add("is-pressed")));
	}, u = (e) => {
		e.key === " " && c();
	};
	n.addEventListener("pointerdown", a);
	for (let e of [
		"pointerup",
		"pointerleave",
		"pointercancel",
		"blur"
	]) n.addEventListener(e, c);
	n.addEventListener("keydown", l), n.addEventListener("keyup", u);
	let d = () => {
		n.removeEventListener("pointerdown", a);
		for (let e of [
			"pointerup",
			"pointerleave",
			"pointercancel",
			"blur"
		]) n.removeEventListener(e, c);
		n.removeEventListener("keydown", l), n.removeEventListener("keyup", u), r.destroy(), s.delete(e);
	};
	return s.set(e, {
		ripple: r,
		detach: d
	}), d;
}
function l(e) {
	return s.get(e)?.ripple ?? null;
}
//#endregion
//#region src/js/icons.js
var u = {
	palette: "M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z",
	content_copy: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
	refresh: "M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z",
	save: "M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z",
	visibility: "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z",
	menu: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
	favorite: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
	arrow_back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
	arrow_forward: "M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z",
	arrow_upward: "M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z",
	arrow_downward: "M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z",
	chevron_right: "M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
	chevron_left: "M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z",
	first_page: "M18.41 16.59L13.82 12l4.59-4.59L17 6l-6 6 6 6zM6 6h2v12H6z",
	last_page: "M5.59 7.41L10.18 12l-4.59 4.59L7 18l6-6-6-6zM16 6h2v12h-2z",
	close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
	add: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
	delete: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
	check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
	edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
	reply: "M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z",
	download: "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z",
	more_vert: "M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
	search: "M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
	mic: "M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z",
	play: "M8 5v14l11-7z",
	stop: "M6 6h12v12H6z",
	pause: "M6 19h4V5H6v14zm8-14v14h4V5h-4z",
	replay: "M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z",
	history: "M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z",
	sync: "M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z",
	open_in_new: "M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",
	code: "M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z",
	settings: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.47.47 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z",
	info: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
	archive: "M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z",
	check_circle: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
	description: "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
	desktop_windows: "M20 3H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h6v2H8v2h8v-2h-2v-2h6c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2",
	forum: "M21 6h-2v9H6v2c0 .55.45 1 1 1h11l4 4V7c0-.55-.45-1-1-1zm-4 6V3c0-.55-.45-1-1-1H3c-.55 0-1 .45-1 1v14l4-4h10c.55 0 1-.45 1-1z",
	local_offer: "m21.41 11.58-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z",
	lock: "M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z",
	map: "M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z",
	memory: "M15 9H9v6h6V9zm-2 4h-2v-2h2v2zm8-2V9h-2V7c0-1.1-.9-2-2-2h-2V3h-2v2h-2V3H9v2H7c-1.1 0-2 .9-2 2v2H3v2h2v2H3v2h2v2c0 1.1.9 2 2 2h2v2h2v-2h2v2h2v-2h2c1.1 0 2-.9 2-2v-2h2v-2h-2v-2h2zm-4 6H7V7h10v10z",
	power_settings_new: "M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42C17.99 7.86 19 9.81 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.19 1.01-4.14 2.58-5.42L6.17 5.17C4.23 6.82 3 9.26 3 12c0 4.97 4.03 9 9 9s9-4.03 9-9c0-2.74-1.23-5.18-3.17-6.83z",
	schedule: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zM12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z",
	star: "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
	verified_user: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z",
	videogame_asset: "M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4-3c-.83 0-1.5-.67-1.5-1.5S18.67 9 19.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z",
	vpn_key: "M12.65 10C11.83 7.67 9.61 6 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6c2.61 0 4.83-1.67 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z",
	warning: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
	notifications: "M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z",
	notifications_none: "M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z",
	done_all: "M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41L6 19l1.41-1.41L1.83 12 .41 13.41z",
	mail: "M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z",
	drafts: "M21.99 8c0-.72-.37-1.35-.94-1.7L12 1 2.95 6.3C2.38 6.65 2 7.28 2 8v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2l-.01-10zM12 13L3.74 7.84 12 3l8.26 4.84L12 13z",
	visibility_off: "M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z",
	person: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
	group: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
	filter_list: "M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z",
	rss_feed: "M6.18 15.64a2.18 2.18 0 1 0 0 4.36a2.18 2.18 0 1 0 0-4.36zM4 4.44v2.83c7.03 0 12.73 5.7 12.73 12.73h2.83c0-8.59-6.97-15.56-15.56-15.56zm0 5.66v2.83c3.9 0 7.07 3.17 7.07 7.07h2.83c0-5.47-4.43-9.9-9.9-9.9z",
	shield: "M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z",
	dns: "M20 13H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-6c0-.55-.45-1-1-1zM7 19c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM20 3H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1zM7 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z",
	comment: "M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18zM18 14H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z",
	logout: "m17 7-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z",
	link: "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
	calendar_today: "M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z",
	error: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z",
	help: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"
};
function d(e, t = "v-icon") {
	let n = u[e];
	return n ? `<svg class="${t}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${n}"/></svg>` : "";
}
function f(e) {
	let t = u[e.getAttribute("data-v-icon")];
	t && !e.firstChild && (e.setAttribute("viewBox", "0 0 24 24"), e.setAttribute("aria-hidden", "true"), e.setAttribute("focusable", "false"), e.innerHTML = `<path d="${t}"/>`);
}
//#endregion
//#region src/js/components.js
var p = /* @__PURE__ */ new WeakMap();
function m(e, t, n) {
	let r = p.get(e);
	if (r || p.set(e, r = /* @__PURE__ */ new Map()), r.has(t)) return r.get(t);
	let i = n() || (() => {}), a = () => {
		r.delete(t), i();
	};
	return r.set(t, a), a;
}
var h = (e, t, n, r) => (e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r)), g = (...e) => () => e.forEach((e) => e && e());
function _(e) {
	return m(e, "button", () => g(e.hasAttribute("data-v-noink") ? null : c(e, { recenters: e.classList.contains("v-fab") }), e.hasAttribute("aria-pressed") && e.hasAttribute("data-v-toggle") ? h(e, "click", () => e.setAttribute("aria-pressed", String(e.getAttribute("aria-pressed") !== "true"))) : null));
}
function v(e) {
	return m(e, "icon-button", () => c(e, {
		center: !0,
		circle: !0
	}));
}
function y(e) {
	return m(e, "control", () => {
		let t = e.querySelector("input"), n = e.querySelector(".v-checkbox__ink, .v-radio__ink, .v-switch__ink");
		if (!t || !n) return null;
		let r = c(n, {
			center: !0,
			circle: !0
		}, document.createElement("span")), i = l(n), a = (e) => {
			!t.disabled && (e.button === void 0 || e.button === 0) && i.down(null, null);
		}, o = () => i.up();
		return g(r, h(e, "pointerdown", a), h(e, "pointerup", o), h(e, "pointerleave", o), h(t, "keydown", (e) => {
			e.key === " " && !e.repeat && !t.disabled && i.down(null, null);
		}), h(t, "keyup", (e) => {
			e.key === " " && i.up();
		}));
	});
}
function b(e) {
	return m(e, "slider", () => {
		let t = e.querySelector(".v-slider__input");
		if (!t) return null;
		let n = e.querySelector(".v-slider__pin"), r = e.querySelector(".v-slider__value input");
		n && !n.firstElementChild && n.appendChild(document.createElement("span"));
		let i = () => {
			let i = +t.min || 0, a = t.max === "" ? 100 : +t.max, o = +t.value, s = a > i ? (o - i) / (a - i) : 0;
			e.style.setProperty("--v-pct", (s * 100).toFixed(3) + "%");
			let c = e.dataset.secondary;
			c != null && e.style.setProperty("--v-pct2", ((Math.max(+c, o) - i) / (a - i) * 100).toFixed(3) + "%");
			let l = t.getBoundingClientRect().width, u = t.offsetLeft + 6 + s * Math.max(0, l - 12);
			e.style.setProperty("--v-pin-x", u + "px"), e.classList.toggle("is-min", o <= i), n && (n.firstElementChild.textContent = t.value), r && document.activeElement !== r && (r.value = t.value);
		}, a = () => {
			r.value === "" || Number.isNaN(+r.value) || (t.value = r.value, i(), t.dispatchEvent(new Event("input", { bubbles: !0 })));
		};
		i();
		let o = typeof ResizeObserver == "function" ? new ResizeObserver(i) : null;
		return o?.observe(t), g(h(t, "input", i), h(t, "change", i), r && h(r, "change", a), () => o?.disconnect());
	});
}
function x(e) {
	e.querySelector(".v-slider__input")?.dispatchEvent(new Event("input"));
}
function S(e) {
	return m(e, "field", () => {
		let t = e.querySelector(".v-field__input");
		if (!t) return null;
		let n = e.querySelector(".v-field__counter"), r = e.hasAttribute("data-v-auto-validate"), i = () => {
			n && (n.textContent = t.maxLength > 0 ? `${t.value.length}/${t.maxLength}` : String(t.value.length)), t.tagName === "TEXTAREA" && (t.style.height = "auto", t.style.height = t.scrollHeight + "px"), r && w(e);
		};
		return i(), g(h(t, "input", i), t.tagName === "SELECT" ? C(e, t) : null);
	});
}
function C(e, t) {
	let n = null, r = (e) => (e || "").replace(/\s+/g, " ").trim(), i = () => {
		try {
			return t.matches(":open");
		} catch {
			return !1;
		}
	}, a = () => {
		let a = t.getAttribute("title");
		if (a !== null && a !== n) return;
		let o = r(e.querySelector(".v-field__label")?.textContent) || r(t.getAttribute("aria-label")), s = [...t.selectedOptions].map((e) => r(e.label || e.textContent)).filter(Boolean).join(", ");
		n = !s || i() ? null : o ? `${o}: ${s}` : s, n === null ? t.removeAttribute("title") : n !== a && t.setAttribute("title", n);
	};
	a();
	let o = g(h(t, "change", a), h(t, "input", a), h(t, "pointerover", a), h(t, "focus", a));
	return () => {
		o(), n !== null && t.getAttribute("title") === n && t.removeAttribute("title");
	};
}
function w(e) {
	let t = e.querySelector(".v-field__input"), n = t.checkValidity();
	e.classList.toggle("is-invalid", !n), t.setAttribute("aria-invalid", String(!n));
	let r = e.querySelector(".v-field__error");
	return r && !n && !r.dataset.static && (r.textContent = t.validationMessage), n;
}
function T(e) {
	return m(e, "tabs", () => {
		let t = e.classList.contains("v-tabs--nav"), n = () => [...e.querySelectorAll(":scope > .v-tab")], r = e.querySelector(":scope > .v-tabs__bar");
		r || (r = document.createElement("span"), r.className = "v-tabs__bar", r.setAttribute("aria-hidden", "true"), e.appendChild(r));
		let i = e.classList.contains("v-tabs--no-ink") ? [] : n().map((e) => c(e, {})), a = t ? n().find((e) => e.hasAttribute("data-selected") || e.getAttribute("aria-current") === "page") || null : n().find((e) => e.getAttribute("aria-selected") === "true") || n()[0], o = (t) => {
			let n = e.scrollWidth || 1;
			return {
				left: t.offsetLeft / n * 100,
				width: t.offsetWidth / n * 100
			};
		}, s = (e, t) => {
			r.style.transform = `translateX(${t}%) scaleX(${e / 100})`;
		}, l = () => {
			if (r.classList.remove("expand", "contract"), a) {
				let e = o(a);
				s(e.width, e.left);
			} else s(0, 0);
		}, u = (e) => {
			for (let r of n()) t ? r.toggleAttribute("data-selected", r === e) : (r.setAttribute("aria-selected", String(r === e)), r.tabIndex = r === e ? 0 : -1);
		}, d = (t, i = !1) => {
			if (t && (t.disabled || t.getAttribute("aria-disabled") === "true")) return;
			if (t === a) {
				u(t);
				return;
			}
			let c = a;
			if (u(t), a = t, i && t && t.focus(), e.dispatchEvent(new CustomEvent("v-tab-change", {
				detail: {
					index: t ? n().indexOf(t) : -1,
					tab: t
				},
				bubbles: !0
			})), !t) {
				if (c) {
					let e = o(c);
					r.classList.remove("expand"), r.classList.add("contract"), s(0, e.left + e.width / 2);
				}
				return;
			}
			if (e.classList.contains("v-tabs--no-slide") || !c) {
				l();
				return;
			}
			let d = e.scrollWidth || 1, f = c.getBoundingClientRect(), p = t.getBoundingClientRect(), m = e.getBoundingClientRect();
			r.classList.remove("contract"), r.classList.add("expand"), n().indexOf(c) < n().indexOf(t) ? s((p.right - f.left) / d * 100 - 5, (f.left - m.left + e.scrollLeft) / d * 100) : s((f.right - p.left) / d * 100 - 5, (p.left - m.left + e.scrollLeft) / d * 100 + 5);
		}, f = (e) => {
			if (e.target === r) {
				if (r.classList.contains("expand") && a) {
					r.classList.replace("expand", "contract");
					let e = o(a);
					s(e.width, e.left);
				} else r.classList.remove("expand", "contract");
			}
		}, p = (n) => {
			let r = n.target.closest(".v-tab");
			r && r.parentElement === e && (t && (n.button > 0 || n.metaKey || n.ctrlKey || n.shiftKey || n.altKey) || d(r));
		}, m = (e) => {
			let t = n().filter((e) => !e.disabled), r = t.indexOf(document.activeElement);
			if (r < 0) return;
			let i = {
				ArrowRight: t[(r + 1) % t.length],
				ArrowLeft: t[(r - 1 + t.length) % t.length],
				Home: t[0],
				End: t.at(-1)
			}[e.key];
			i && (e.preventDefault(), d(i, !0));
		};
		if (t) u(a);
		else {
			for (let e of n()) e.setAttribute("role", "tab"), e.tabIndex = e === a ? 0 : -1, e.setAttribute("aria-selected", String(e === a));
			e.setAttribute("role", "tablist");
		}
		l();
		let _ = typeof ResizeObserver == "function" ? new ResizeObserver(l) : null;
		return _?.observe(e), e.vSelect = (e) => d(e >= 0 ? n()[e] ?? null : null), g(h(e, "click", p), t ? null : h(e, "keydown", m), h(r, "transitionend", f), () => _?.disconnect(), ...i);
	});
}
function E(e) {
	return m(e, "menu", () => {
		let t = e.getAttribute("aria-multiselectable") === "true", n = () => [...e.querySelectorAll(".v-item:not([aria-disabled=\"true\"])")];
		for (let t of e.querySelectorAll(".v-item")) t.hasAttribute("role") || t.setAttribute("role", "option"), t.hasAttribute("aria-selected") || t.setAttribute("aria-selected", "false");
		let r = n().find((e) => e.getAttribute("aria-selected") === "true") || n()[0];
		for (let e of n()) e.tabIndex = e === r ? 0 : -1;
		let i = (n) => {
			if (t) n.setAttribute("aria-selected", String(n.getAttribute("aria-selected") !== "true"));
			else for (let t of e.querySelectorAll(".v-item")) t.setAttribute("aria-selected", String(t === n));
			e.dispatchEvent(new CustomEvent("v-select", {
				detail: {
					item: n,
					selected: [...e.querySelectorAll("[aria-selected=\"true\"]")]
				},
				bubbles: !0
			}));
		}, a = (e) => {
			for (let t of n()) t.tabIndex = t === e ? 0 : -1;
			e.focus();
		};
		return g(h(e, "click", (t) => {
			let n = t.target.closest(".v-item");
			n && e.contains(n) && n.getAttribute("aria-disabled") !== "true" && (i(n), a(n));
		}), h(e, "keydown", (e) => {
			let t = n(), r = t.indexOf(document.activeElement), o = {
				ArrowDown: t[Math.min(t.length - 1, r + 1)],
				ArrowUp: t[Math.max(0, r - 1)],
				Home: t[0],
				End: t.at(-1)
			};
			if (o[e.key]) {
				e.preventDefault(), a(o[e.key]);
				return;
			}
			if ((e.key === "Enter" || e.key === " ") && r >= 0) {
				e.preventDefault(), i(t[r]);
				return;
			}
			if (e.key.length === 1 && /\S/.test(e.key)) {
				let n = t.slice(r + 1).concat(t.slice(0, r + 1)).find((t) => t.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));
				n && a(n);
			}
		}));
	});
}
function D(e, { modal: t = !0 } = {}) {
	e.classList.remove("is-closing"), e.open || (t ? e.showModal() : e.show()), m(e, "dialog", () => g(h(e, "cancel", (t) => {
		t.preventDefault(), e.hasAttribute("data-v-modal") || O(e);
	}), h(e, "click", (t) => {
		if (t.target.closest("[data-v-dialog-close]")) {
			O(e, t.target.closest("[data-v-dialog-close]").getAttribute("data-v-dialog-close") || "");
			return;
		}
		if (t.target === e && !e.hasAttribute("data-v-modal")) {
			let n = e.getBoundingClientRect();
			(t.clientX < n.left || t.clientX > n.right || t.clientY < n.top || t.clientY > n.bottom) && O(e);
		}
	}))), e.querySelector("[autofocus], .v-dialog__buttons .v-button:last-child")?.focus();
}
function O(e, t = "") {
	if (!e.open || e.classList.contains("is-closing")) return;
	let n = typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches, r = () => {
		e.classList.remove("is-closing"), e.close(t);
	};
	if (n || typeof e.getAnimations != "function") {
		r();
		return;
	}
	e.classList.add("is-closing");
	let i = e.getAnimations();
	if (!i.length) {
		r();
		return;
	}
	Promise.all(i.map((e) => e.finished.catch(() => {}))).then(r);
}
var k = null, A = 0;
function j(e, { duration: t = 3e3, action: n = null, capsule: r = !1, copy: i = !1 } = {}) {
	k || (k = document.createElement("div"), k.className = "v-toast", k.setAttribute("role", "status"), k.setAttribute("aria-live", "polite"), document.body.appendChild(k)), clearTimeout(A), k.classList.toggle("v-toast--capsule", r), k.replaceChildren();
	let a = document.createElement("span");
	if (a.className = "v-toast__text", a.textContent = e, k.appendChild(a), n) {
		let e = document.createElement("button");
		e.className = "v-button v-toast__action", e.textContent = n.label, e.addEventListener("click", () => {
			n.onClick?.(), N();
		}), k.appendChild(e), _(e);
	}
	if (i) {
		let t = typeof i == "string" ? i : e, n = document.createElement("button");
		n.type = "button", n.className = "v-icon-button v-toast__copy";
		let r = (e, t) => {
			n.innerHTML = d(e), n.title = t, n.setAttribute("aria-label", t);
		};
		r("content_copy", "Copy");
		let o = async () => {
			let e = await M(t);
			r(e ? "check" : "content_copy", e ? "Copied" : "Copy failed");
		};
		a.classList.add("v-toast__text--copy"), a.title = "Click to copy", a.addEventListener("click", o), n.addEventListener("click", o), k.appendChild(n), v(n);
	}
	return requestAnimationFrame(() => k.classList.add("is-open")), t > 0 && t !== Infinity && (A = setTimeout(N, t)), { hide: N };
}
async function M(e) {
	try {
		return await navigator.clipboard.writeText(e), !0;
	} catch {}
	let t = document.createElement("textarea");
	t.value = e, t.setAttribute("readonly", ""), t.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none", document.body.appendChild(t), t.select();
	let n = !1;
	try {
		n = document.execCommand("copy");
	} catch {
		n = !1;
	}
	return t.remove(), n;
}
function N() {
	clearTimeout(A), k?.classList.remove("is-open");
}
function P(e, t, n) {
	let r = (e) => Math.max(0, Math.min(1, e));
	e.classList.add("is-transiting"), e.style.setProperty("--v-value", String(r(t))), n != null && e.style.setProperty("--v-secondary-value", String(r(n))), e.setAttribute("role", "progressbar"), e.setAttribute("aria-valuemin", "0"), e.setAttribute("aria-valuemax", "100"), e.setAttribute("aria-valuenow", String(Math.round(r(t) * 100)));
}
function F(e) {
	return m(e, "spinner", () => (e.querySelector("svg") || (e.innerHTML = "<svg viewBox=\"0 0 28 28\" aria-hidden=\"true\"><circle cx=\"14\" cy=\"14\" r=\"11\"/></svg>"), e.hasAttribute("role") || e.setAttribute("role", "progressbar"), null));
}
//#endregion
//#region src/index.js
var I = [
	[".v-button:not(.v-toast__action)", _],
	[".v-fab", _],
	[".v-icon-button", v],
	[".v-checkbox, .v-radio, .v-switch", y],
	[".v-slider", b],
	[".v-field", S],
	[".v-tabs", T],
	[".v-menu[role=\"listbox\"]", E],
	[".v-spinner", F],
	["svg[data-v-icon]", f]
];
function L(e = document) {
	for (let [t, n] of I) e.matches?.(t) && n(e), e.querySelectorAll(t).forEach((e) => n(e));
}
function R(e = document.body) {
	L(e);
	let t = new MutationObserver((e) => {
		for (let t of e) for (let e of t.addedNodes) e.nodeType === 1 && L(e);
	});
	return t.observe(e, {
		childList: !0,
		subtree: !0
	}), () => t.disconnect();
}
function z(e, t = document.documentElement) {
	e ? t.setAttribute("data-theme", e) : t.removeAttribute("data-theme");
}
//#endregion
export { u as ICONS, o as Ripple, _ as attachButton, y as attachControl, S as attachField, v as attachIconButton, E as attachMenu, c as attachRipple, b as attachSlider, F as attachSpinner, T as attachTabs, O as closeDialog, M as copyText, f as fillIcon, N as hideToast, d as icon, L as init, R as observe, D as openDialog, i as outerOpacity, x as refreshSlider, l as rippleOf, P as setProgress, z as setTheme, j as toast, w as validateField, r as waveOpacity, n as waveRadius };
