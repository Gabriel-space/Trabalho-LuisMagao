// Selecionando os elementos do HTML
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherContainer = document.getElementById('weather-container');
const errorMessage = document.getElementById('error-message');

const cityNameEl = document.getElementById('city-name');
const weatherIconEl = document.getElementById('weather-icon');
const temperatureEl = document.getElementById('temperature');
const descriptionEl = document.getElementById('description');
const forecastCardsContainer = document.getElementById('forecast-cards');

// API da OpenWeatherMap
const API_KEY = 'a54ee246c1fc553e122ea8527229bb74';

// Buscador de dados do clima
async function getWeatherData(city) {
    // esconde os containers
    weatherContainer.classList.add('hidden');
    errorMessage.classList.add('hidden');

    try {
        // Conversor para coordenadas
        const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`;
        
        const geoResponse = await fetch(geoUrl);
        if (!geoResponse.ok) {
            throw new Error('Erro ao buscar coordenadas.');
        }

        const geoData = await geoResponse.json();
        // verifica se encontrou a cidade
        if (!geoData || geoData.length === 0) {
            throw new Error('Localização não encontrada. Verifique o nome digitado.');
        }

        const { lat, lon } = geoData[0]; // laitude e longitude

        // buscar clima que usa lat e lon
        // URL para o tempo atual
        const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt_br`;
        
        // URL para a previsão de 5 dias
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt_br`;

        // requisições paralelas
        const [currentResponse, forecastResponse] = await Promise.all([
            fetch(currentWeatherUrl),
            fetch(forecastUrl)
        ]);

        if (!currentResponse.ok || !forecastResponse.ok) {
            throw new Error('Erro ao buscar dados do tempo.');
        }

        const currentData = await currentResponse.json();
        const forecastData = await forecastResponse.json();

        displayCurrentWeather(currentData);
        displayForecast(forecastData);

        // Mostra os dadods
        weatherContainer.classList.remove('hidden');

    } catch (error) {
        console.error("Erro no processo:", error);
        // Mensagem de erro
        errorMessage.querySelector('p').textContent = error.message;
        errorMessage.classList.remove('hidden');
    }
}

// Função para exibir o tempo atual
function displayCurrentWeather(data) {
    cityNameEl.textContent = data.name;
    temperatureEl.textContent = `${Math.round(data.main.temp)}°C`;
    descriptionEl.textContent = data.weather[0].description;
    weatherIconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

// exibir a previsão
function displayForecast(data) {
    // Limpa previsões antigas
    forecastCardsContainer.innerHTML = '';

    // retorna as previsoes a cada 3 horas
    const dailyForecasts = data.list.filter(item => {
        // Pega a previsão do meio-dia (12:00) de cada dia
        return item.dt_txt.includes("12:00:00");
    });

    dailyForecasts.forEach(forecast => {
        const card = document.createElement('div');
        card.className = 'forecast-card';

        const date = new Date(forecast.dt * 1000);
        const day = date.toLocaleDateString('pt-BR', { weekday: 'short' });
        const formattedDate = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

        card.innerHTML = `
            <p class="date">${day.charAt(0).toUpperCase() + day.slice(1)} (${formattedDate})</p>
            <img src="https://openweathermap.org/img/wn/${forecast.weather[0].icon}.png" alt="Ícone do tempo">
            <p class="temp">${Math.round(forecast.main.temp)}°C</p>
        `;

        forecastCardsContainer.appendChild(card);
    });
}

// Butao de busca
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    }
});

// tecla enter
cityInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        }
    }
});