const elements = {
	form: document.getElementById("image-form"),
	width: document.getElementById("width"),
	height: document.getElementById("height"),
	grayscale: document.getElementById("grayscale"),
	random: document.getElementById("random"),
	status: document.getElementById("status"),
	bear: document.getElementById("bear"),
	loader: document.getElementById("loader"),
	canvas: document.getElementById("canvas"),
	directLink: document.getElementById("direct-link"),
	download: document.getElementById("download"),
	themeToggle: document.getElementById("theme-toggle"),
	app: document.getElementById("app"),
};

const MIN_SIZE = 50;
const MAX_SIZE = 2000;

const setStatus = (text, tone = "info") => {
	elements.status.textContent = text;
	elements.status.dataset.tone = tone;
};

const clearStatus = () => {
	setStatus("");
};

const toggleLoading = (isLoading) => {
	elements.loader.style.display = isLoading ? "flex" : "none";
	elements.bear.style.opacity = isLoading ? "0" : "1";
};

const buildUrl = (width, height, grayscale) => {
	const clampedWidth = Math.max(MIN_SIZE, Math.min(MAX_SIZE, width));
	const clampedHeight = Math.max(MIN_SIZE, Math.min(MAX_SIZE, height));
	const graySegment = grayscale ? "/g" : "";
	return `https://placebear.com${graySegment}/${clampedWidth}/${clampedHeight}`;
};

const randomSize = () => {
	const w = Math.floor(Math.random() * 800) + 300;
	const h = Math.floor(Math.random() * 600) + 300;
	return { w, h };
};

const setTheme = (mode) => {
	document.documentElement.dataset.theme = mode;
	elements.app.dataset.theme = mode;
	elements.themeToggle.checked = mode === "dark";
	localStorage.setItem("placebear-theme", mode);
};

const initTheme = () => {
	const saved = localStorage.getItem("placebear-theme");
	const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
	setTheme(saved || (prefersDark ? "dark" : "light"));
};

const renderLink = (url) => {
	elements.directLink.innerHTML = url
		? `<a href="${url}" target="_blank" rel="noopener">Direct image link</a>`
		: "";
};

const loadBear = (width, height, grayscale) => {
	const url = buildUrl(width, height, grayscale);
	toggleLoading(true);
	setStatus("Fetching a bear…", "info");

	const img = new Image();
	img.onload = () => {
		elements.bear.src = url;
		elements.bear.alt = `Bear ${width}x${height}${grayscale ? " grayscale" : ""}`;
		toggleLoading(false);
		renderLink(url);
		clearStatus();
	};
	img.onerror = () => {
		toggleLoading(false);
		setStatus("Could not load bear. Try again.", "error");
	};
	img.src = url;
};

const onSubmit = (event) => {
	event.preventDefault();
	const width = parseInt(elements.width.value, 10);
	const height = parseInt(elements.height.value, 10);
	if (Number.isNaN(width) || Number.isNaN(height)) {
		setStatus("Enter valid width and height.", "warning");
		return;
	}
	loadBear(width, height, elements.grayscale.checked);
};

const onRandom = () => {
	const { w, h } = randomSize();
	elements.width.value = w;
	elements.height.value = h;
	loadBear(w, h, elements.grayscale.checked);
};

const onDownload = () => {
	const url = elements.bear.src;
	if (!url) {
		setStatus("Load an image before downloading.", "warning");
		return;
	}
	const link = document.createElement("a");
	link.href = url;
	link.download = "placebear.jpg";
	link.rel = "noopener";
	link.click();
};

const wireEvents = () => {
	elements.form.addEventListener("submit", onSubmit);
	elements.random.addEventListener("click", onRandom);
	elements.download.addEventListener("click", onDownload);
	elements.themeToggle.addEventListener("change", (event) => {
		setTheme(event.target.checked ? "dark" : "light");
	});
};

document.addEventListener("DOMContentLoaded", () => {
	initTheme();
	wireEvents();
	loadBear(parseInt(elements.width.value, 10), parseInt(elements.height.value, 10), elements.grayscale.checked);
});
