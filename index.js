const searchInput = document.querySelector('#search');
const resultsContainer = document.querySelector('#results-container');

const API_KEY = 'a91f26c7a1bfc44ea26d8e9630d846f6';

let countries = [];

const getCountries = async () => {
  const API_URL = 'https://restcountries.com/v3.1/all?fields=name,flags,capital,population,region,subregion,latlng,tld';
  try {
    const response = await fetch(API_URL);
    countries = await response.json();
    console.log(`Cargados ${countries.length} países.`);
  } catch (error) {
    console.error('Error cargando países:', error);
  }
};

getCountries();

searchInput.addEventListener('input', (e) => {
  const inputValue = e.target.value.toLowerCase().trim();
  resultsContainer.innerHTML = '';

  if (!inputValue) return; 

  const filtered = countries.filter(country => 
    country.name.common.toLowerCase().startsWith(inputValue)
  );

  if (filtered.length > 10) {
    renderNotification('Demasiados países coinciden. Por favor, escribe más letras.');
    
  } else if (filtered.length >= 2 && filtered.length <= 10) {
    renderList(filtered);
    
  } else if (filtered.length === 1) {
    renderOne(filtered[0]);
    
  } else {
    renderNotification('No se encontró ningún país con ese nombre.');
  }
});

function renderNotification(message) {
  const p = document.createElement('p');
  p.classList.add('notification'); 
  p.textContent = message;
  resultsContainer.appendChild(p);
}

function renderList(list) {
  const ul = document.createElement('ul');
  ul.classList.add('country-list');

  list.forEach(country => {
    const li = document.createElement('li');
    li.innerHTML = `
      <img src="${country.flags.svg}" alt="${country.name.common}">
      <span>${country.name.common}</span>
    `;
    
    li.addEventListener('click', () => {
      resultsContainer.innerHTML = '';
      renderOne(country);
      searchInput.value = country.name.common; 
    });

    ul.appendChild(li);
  });

  resultsContainer.appendChild(ul);
}

async function renderOne(country) {
  let weatherHTML = '<p>Cargando clima...</p>';
  
  if (API_KEY !== 'TU_API_KEY_AQUI') {
    try {
      const [lat, lon] = country.latlng;
      const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=es`);
      
      if (!res.ok) throw new Error('Error clima');
      
      const weatherData = await res.json();
      const temp = Math.round(weatherData.main.temp);
      const icon = weatherData.weather[0].icon;
      const desc = weatherData.weather[0].description;
      
      weatherHTML = `
        <div class="weather-info">
          <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="Icono clima">
          <div class="weather-text">
            <p>${desc.charAt(0).toUpperCase() + desc.slice(1)} | ${temp}°C</p>
            <p style="font-size: 0.9rem; color: #94a3b8; font-weight: normal;">Humedad: ${weatherData.main.humidity}%</p>
          </div>
        </div>
      `;
    } catch (error) {
      weatherHTML = '<p style="color: #ef4444; margin-top:10px;">No se pudo cargar el clima</p>';
    }
  } else {
    weatherHTML = '<p style="font-size: 0.8rem; color: #fbbf24; margin-top:10px;">(Falta API Key)</p>';
  }

  const div = document.createElement('div');
  div.classList.add('country-detail');
  
  div.innerHTML = `
    <div class="detail-flag">
      <img src="${country.flags.svg}" alt="Bandera de ${country.name.common}">
    </div>
    <div class="detail-info">
      <h2>${country.name.common}</h2>
      <ul>
        <li><strong>Capital:</strong> ${country.capital ? country.capital[0] : 'N/A'}</li>
        <li><strong>Población:</strong> ${country.population.toLocaleString()}</li>
        <li><strong>Región:</strong> ${country.region}</li>
        <li><strong>Idiomas:</strong> ${country.languages ? Object.values(country.languages).join(', ') : 'N/A'}</li>
      </ul>
      ${weatherHTML}
    </div>
  `;

  resultsContainer.appendChild(div);
}