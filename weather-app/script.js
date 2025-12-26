const API_KEY = "9c2819c41049ca5acb54bb40a6099109"; // Replace with your OpenWeather API key

const elements = {
	form: document.getElementById("search-form"),
	input: document.getElementById("city-input"),
	status: document.getElementById("status"),
	currentLocation: document.getElementById("current-location"),
	currentTemp: document.getElementById("current-temp"),
	currentDesc: document.getElementById("current-desc"),
	currentMeta: document.getElementById("current-meta"),
	currentIcon: document.getElementById("current-icon"),
	forecastSubtitle: document.getElementById("forecast-subtitle"),
	forecastGrid: document.getElementById("forecast-grid"),
	themeToggle: document.getElementById("theme-toggle"),
	app: document.getElementById("app"),
};

const formatters = {
	temp: (value) => `${Math.round(value)}°C`,
	wind: (value) => `${Math.round(value)} m/s`,
	humidity: (value) => `${value}%`,
};

const setStatus = (message, tone = "info") => {
	elements.status.textContent = message;
	elements.status.dataset.tone = tone;
};

const clearStatus = () => {
	elements.status.textContent = "";
	elements.status.dataset.tone = "";
};

const setTheme = (mode) => {
	document.documentElement.dataset.theme = mode;
	elements.app.dataset.theme = mode;
	elements.themeToggle.checked = mode === "dark";
	localStorage.setItem("weather-theme", mode);
};

const initTheme = () => {
	const saved = localStorage.getItem("weather-theme");
	const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
	const mode = saved || (prefersDark ? "dark" : "light");
	setTheme(mode);
};

const iconUrl = (icon) => `https://openweathermap.org/img/wn/${icon}@2x.png`;

const renderCurrent = (data) => {
	elements.currentLocation.textContent = `${data.name}, ${data.sys.country}`;
	elements.currentTemp.textContent = formatters.temp(data.main.temp);
	elements.currentDesc.textContent = data.weather[0].description;
	elements.currentMeta.innerHTML = `
		Feels like ${formatters.temp(data.main.feels_like)} ·
		Humidity ${formatters.humidity(data.main.humidity)} ·
		Wind ${formatters.wind(data.wind.speed)}
	`;
	elements.currentIcon.src = iconUrl(data.weather[0].icon);
	elements.currentIcon.alt = data.weather[0].description;
};

const groupForecast = (list) => {
	const byDate = new Map();
	list.forEach((item) => {
		const date = item.dt_txt.split(" ")[0];
		if (!byDate.has(date)) byDate.set(date, []);
		byDate.get(date).push(item);
	});

	const toMiddayScore = (time) => Math.abs(new Date(time).getHours() - 12);

	return Array.from(byDate.entries())
		.slice(0, 5)
		.map(([date, items]) => {
			const temps = items.map((i) => i.main);
			const min = Math.min(...temps.map((t) => t.temp_min));
			const max = Math.max(...temps.map((t) => t.temp_max));
			const best = items.reduce((acc, cur) => {
				return toMiddayScore(cur.dt_txt) < toMiddayScore(acc.dt_txt) ? cur : acc;
			}, items[0]);

			return {
				date,
				min,
				max,
				icon: best.weather[0].icon,
				desc: best.weather[0].description,
			};
		});
};

const renderForecast = (list) => {
	const days = groupForecast(list);
	if (!days.length) {
		elements.forecastGrid.innerHTML = "";
		elements.forecastSubtitle.textContent = "No forecast available.";
		return;
	}

	elements.forecastSubtitle.textContent = "Updated just now";
	elements.forecastGrid.innerHTML = days
		.map((day) => {
			const prettyDate = new Date(`${day.date}T12:00:00`);
			const weekday = prettyDate.toLocaleDateString(undefined, { weekday: "short" });
			const label = `${weekday} ${prettyDate.getMonth() + 1}/${prettyDate.getDate()}`;
			return `
				<article class="forecast-card">
					<p class="eyebrow">${label}</p>
					<img src="${iconUrl(day.icon)}" alt="${day.desc}" class="weather-icon" />
					<p class="desc">${day.desc}</p>
					<p class="temps">
						<span class="max">${formatters.temp(day.max)}</span>
						<span class="min">${formatters.temp(day.min)}</span>
					</p>
				</article>
			`;
		})
		.join("");
};

const geocodeCity = async (city) => {
	const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`;
	const res = await fetch(url);
	if (!res.ok) throw new Error("Unable to reach geocoding service.");
	const data = await res.json();
	if (!data.length) throw new Error("City not found. Try another name.");
	return data[0];
};

const fetchCurrentWeather = async (lat, lon) => {
	const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
	const res = await fetch(url);
	if (!res.ok) throw new Error("Could not fetch current weather.");
	return res.json();
};

const fetchForecast = async (lat, lon) => {
	const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
	const res = await fetch(url);
	if (!res.ok) throw new Error("Could not fetch forecast.");
	return res.json();
};

const fetchWeather = async (city) => {
	if (!API_KEY || API_KEY.includes("YOUR_API_KEY")) {
		setStatus("Add your OpenWeather API key in script.js to fetch data.", "warning");
		return;
	}

	setStatus("Loading weather…", "info");

	try {
		const { lat, lon, name, country } = await geocodeCity(city);
		const [current, forecast] = await Promise.all([
			fetchCurrentWeather(lat, lon),
			fetchForecast(lat, lon),
		]);

		current.name = name;
		current.sys.country = country;

		renderCurrent(current);
		renderForecast(forecast.list);
		clearStatus();
	} catch (error) {
		setStatus(error.message || "Something went wrong.", "error");
	}
};

const wireEvents = () => {
	elements.form.addEventListener("submit", (event) => {
		event.preventDefault();
		const city = elements.input.value.trim();
		if (!city) {
			setStatus("Please enter a city name.", "warning");
			return;
		}
		fetchWeather(city);
	});

	elements.themeToggle.addEventListener("change", (event) => {
		setTheme(event.target.checked ? "dark" : "light");
	});
};

document.addEventListener("DOMContentLoaded", () => {
	initTheme();
	wireEvents();
});
