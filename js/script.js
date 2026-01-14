import { API_KEY } from './config.js';
console.log(API_KEY);
const global = {
  currentPath: window.location.pathname,
  search: {
    term: '',
    type: '',
    page: 1,
    totalPages: 1,
    totalResult: 0,
  },
  api: {
    apiUrl: 'https://api.themoviedb.org/3/',
  },
};

function highlightActiveLink() {
  const links = document.querySelectorAll('.nav-link');
  links.forEach((link) => {
    if (link.getAttribute('href') === global.currentPath) {
      link.classList.add('active');
    }
  });
}
async function displayMovieDetails() {
  const movieId = window.location.search.split('=')[1]; // array is  ['', '1242898'];
  const movie = await fetchDataFromAPI(`movie/${movieId}`);
  displayBackgroundImage('movie', movie.backdrop_path);
  // console.log('Movie budget:', movie.budget);
  // console.log('Full movie object:', movie);
  const div = document.createElement('div');
  div.innerHTML = `
            <div class="details-top">
          <div>
            ${
              movie.poster_path
                ? `<img src='https://image.tmdb.org/t/p/w500${movie.poster_path}' class='card-img-top' alt='${movie.title}'/> `
                : `<img src="images/no-image.jpg" class="card-img-top" alt="${movie.title}" />`
            }
          </div>
          <div>
            <h2>${movie.title}</h2>
            <p>
              <i class="fas fa-star text-primary"></i>
              ${movie.vote_average.toFixed(1)} / 10
            </p>
            <p class="text-muted">Release Date: ${movie.release_date}</p>
            <p>
              ${movie.overview}
            </p>
            <h5>Genres</h5>
            <ul class="list-group">
               ${movie.genres.map((genre) => `<li>${genre.name}</li>`).join('')} 
            </ul>
            <a href="${movie.homepage}
            "
             target="_blank" class="btn">Visit Movie Homepage</a>
          </div>
        </div>
        <div class="details-bottom">
          <h2>Movie Info</h2>
          <ul>
            <li><span class="text-secondary">Budget:</span> $${addCommasToNumbers(
              movie.budget,
            )}</li>
            <li><span class="text-secondary">Revenue:</span> $${addCommasToNumbers(
              movie.revenue,
            )}</li>
            <li><span class="text-secondary">Runtime:</span> ${movie.runtime} minutes</li>
            <li><span class="text-secondary">Status:</span> ${movie.status}</li>
          </ul>
          <h4>Production Companies</h4>
          <div class="list-group">
              ${movie.production_companies.map(
                (company) => `<span>${company.name}</span>`,
              )}
          </div>
        </div>
  `;
  document.querySelector('#movie-details').appendChild(div);
}
async function displayShowDetails() {
  const showId = window.location.search.split('=')[1]; // array is  ['', '1242898'];
  const show = await fetchDataFromAPI(`tv/${showId}`);
  displayBackgroundImage('tv', show.backdrop_path);
  console.log('Full show object:', show);
  const div = document.createElement('div');
  div.innerHTML = `
            <div class="details-top">
          <div>
            ${
              show.poster_path
                ? `<img src='https://image.tmdb.org/t/p/w500${show.poster_path}' class='card-img-top' alt='${show.name}'/> `
                : `<img src="images/no-image.jpg" class="card-img-top" alt="${show.name}" />`
            }
          </div>
          <div>
            <h2>${show.name}</h2>
            <p>
              <i class="fas fa-star text-primary"></i>
              ${show.vote_average.toFixed(1)} / 10
            </p>
            <p class="text-muted">Release Date: ${show.first_air_date}</p>
            <p>
              ${show.overview}
            </p>
            <h5>Genres</h5>
            <ul class="list-group">
               ${show.genres.map((genre) => `<li>${genre.name}</li>`).join('')} 
            </ul>
            <a href="${show.homepage} "
             target="_blank" class="btn">Visit Show Homepage</a>
          </div>
        </div>
        <div class="details-bottom">
          <h2>Show Info</h2>
          <ul>
            <li><span class="text-secondary">No of episodes:</span>${
              show.number_of_episodes
            } </li>
            <li><span class="text-secondary">Revenue:</span> ${
              show.number_of_seasons
            }</li>
            <li><span class="text-secondary">Runtime:</span> ${
              show.episode_run_time
            } minutes</li>
            <li><span class="text-secondary">Status:</span> ${show.status}</li>
          </ul>
          
        </div>
  `;
  document.querySelector('#show-details').appendChild(div);
}
function addCommasToNumbers(number) {
  return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
function displayBackgroundImage(type, backgroundPath) {
  const overlayDiv = document.createElement('div');
  overlayDiv.style.backgroundImage = `url(https://image.tmdb.org/t/p/original/${backgroundPath})`;
  overlayDiv.style.backgroundSize = 'cover';
  overlayDiv.style.backgroundPosition = 'center';
  overlayDiv.style.backgroundRepeat = 'no-repeat';
  overlayDiv.style.height = '100vh';
  overlayDiv.style.width = '100vw';
  overlayDiv.style.position = 'absolute';
  overlayDiv.style.top = '0';
  overlayDiv.style.left = '0';
  overlayDiv.style.zIndex = '-1';
  overlayDiv.style.opacity = '0.1';
  if (type === 'movie') {
    document.querySelector('#movie-details').appendChild(overlayDiv);
  } else {
    document.querySelector('#show-details').appendChild(overlayDiv);
  }
}
// show alert
function showAlert(message, className) {
  const alertEl = document.createElement('div');
  alertEl.classList.add('alert', className);
  alertEl.appendChild(document.createTextNode(message));
  document.querySelector('#alert').appendChild(alertEl);

  setTimeout(() => alertEl.remove(), 3000);
}
// Search movie/shows
async function search() {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  global.search.type = urlParams.get('type');
  global.search.term = urlParams.get('search-term');
  if (global.search.term !== '' && global.search.term !== null) {
    const { results, total_pages, page, total_results } = await searchAPIData();
    global.search.page = page;
    global.search.totalPages = total_pages;
    global.search.totalResult = total_results;

    if (results.length === 0) {
      showAlert('No results Found');
    }
    displaySearchResults(results);
    document.querySelector('#search-term').value = '';
  } else {
    showAlert('Please enter a search term');
  }
}
function displaySearchResults(results) {
  document.querySelector('#search-results').innerHTML = '';
  document.querySelector('#search-results-heading').innerHTML = '';
  document.querySelector('#pagination').innerHTML = '';

  results.forEach((result) => {
    const div = document.createElement('div');
    div.classList.add('card');
    div.innerHTML = `
    
            <a href="${global.search.type}-details.html?id=${result.id}">
               ${
                 result.poster_path
                   ? `<img src='https://image.tmdb.org/t/p/w500${
                       result.poster_path
                     }' class='card-img-top'
                    alt='${
                      global.search.type === 'movie' ? result.title : result.name
                    }'/> `
                   : `<img src="images/no-image.jpg" class="card-img-top"
                    alt='${
                      global.search.type === 'movie' ? result.title : result.name
                    }' />`
               }
            </a>
            <div class="card-body">
              <h5 class="card-title">'${
                global.search.type === 'movie' ? result.title : result.name
              }</h5>
              <p class="card-text">
                <small class="text-muted">Release: ${
                  global.search.type === 'movie'
                    ? result.release_date
                    : result.first_air_date
                }</small>
              </p>
            </div>
       `;
    document.querySelector('#search-results-heading').innerHTML = `
        <h2>${results.length} of ${global.search.totalResult} Results for ${global.search.term}</h2>
       `;
    document.querySelector('#search-results').appendChild(div);
  });
  displayPagination();
}
// create and display pagination for search
function displayPagination() {
  const div = document.createElement('div');
  div.classList.add('pagination');
  div.innerHTML = `
   <button class="btn btn-primary" id="prev">Prev</button>
          <button class="btn btn-primary" id="next">Next</button>
          <div class="page-counter">Page ${global.search.page} of ${global.search.totalPages}</div>
  `;
  // disable bttn for prev result
  document.querySelector('#pagination').appendChild(div);
  if (global.search.page === 1) {
    document.querySelector('#prev').disabled = true;
  } // disable bttn for last result
  if (global.search.page === global.search.totalPages) {
    document.querySelector('#next').disabled = true;
  }
  //next page
  document.querySelector('#next').addEventListener('click', async () => {
    global.search.page++;
    const { results, total_pages } = await searchAPIData();
    displaySearchResults(results);
  });
  document.querySelector('#prev').addEventListener('click', async () => {
    global.search.page--;
    const { results, total_pages } = await searchAPIData();
    displaySearchResults(results);
  });
}
async function searchAPIData() {
  console.log('searchAPIData() called with endpoint');
  const API_URL = global.api.apiUrl;
  showSpinner();

  const response = await fetch(
    `${API_URL}search/${global.search.type}?api_key=${API_KEY}&language=en-US&query=${global.search.term}&page=${global.search.page}`,
  );
  const data = await response.json();
  hideSpinner();
  return data;
}

async function displaySlider() {
  const { results } = await fetchDataFromAPI('movie/now_playing');
  results.forEach((movie) => {
    const div = document.createElement('div');
    div.classList.add('swiper-slide');
    div.innerHTML = `
            <a href="movie-details.html?id=${movie.id}">
              <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title}" />
            </a>
            <h4 class="${movie.title}">
              <i class="fas fa-star text-secondary"></i> ${movie.vote_average} / 10
            </h4> 
     `;
    document.querySelector('.swiper-wrapper').appendChild(div);
    initSwiper();
  });
}
function initSwiper() {
  const swiper = new Swiper('.swiper', {
    slidesPerView: 1,
    spaceBetween: 30,
    freeMode: true,
    loop: true,
    autoplay: {
      delay: 4000,
      disableOnInteraction: false,
    },
    breakpoints: {
      500: {
        slidesPerView: 2,
      },
      700: {
        slidesPerView: 3,
      },
      1200: {
        slidesPerView: 4,
      },
    },
  });
}

// make function that fetch data from api
async function fetchDataFromAPI(endpoint) {
  console.log('fetchDataFromAPI called with endpoint:', endpoint);
  const API_URL = global.api.apiUrl;
  showSpinner();

  const response = await fetch(`${API_URL}${endpoint}?api_key=${API_KEY}&language=en-US`);
  const data = await response.json();
  hideSpinner();
  return data;
}
async function displayPopularMovies() {
  const { results } = await fetchDataFromAPI('movie/popular');
  results.forEach((movie) => {
    const div = document.createElement('div');
    div.classList.add('card');
    div.innerHTML = `
  
          <a href="movie-details.html?id=${movie.id}">
             ${
               movie.poster_path
                 ? `<img src='https://image.tmdb.org/t/p/w500${movie.poster_path}' class='card-img-top' alt='${movie.title}'/> `
                 : `<img src="images/no-image.jpg" class="card-img-top" alt="${movie.title}" />`
             }
          </a>
          <div class="card-body">
            <h5 class="card-title">${movie.title}</h5>
            <p class="card-text">
              <small class="text-muted">Release: ${movie.release_date}</small>
            </p>
          </div>
     `;
    document.querySelector('#popular-movies').appendChild(div);
  });
}
async function displayPopularShows() {
  const { results } = await fetchDataFromAPI('tv/popular');

  results.forEach((show) => {
    const div = document.createElement('div');
    div.classList.add('card');
    div.innerHTML = `
          <a href="tv-details.html?id=${show.id}">
             ${
               show.poster_path
                 ? `<img src='https://image.tmdb.org/t/p/w500${show.poster_path}' class='card-img-top' alt='${show.name}'/> `
                 : `<img src="images/no-image.jpg" class="card-img-top" alt="${show.name}" />`
             }
          </a>
          <div class="card-body">
            <h5 class="card-title">${show.name}</h5>
            <p class="card-text">
              <small class="text-muted">Release: ${show.first_air_date}</small>
            </p>
          </div>
     `;
    document.querySelector('#popular-shows').appendChild(div);
  });
}
function showSpinner() {
  document.querySelector('.spinner').classList.add('show');
}
function hideSpinner() {
  document.querySelector('.spinner').classList.remove('show');
}

function init() {
  // Debug: Check what pathname we're getting
  console.log('Current pathname:', global.currentPath);
  console.log('Pathname type:', typeof global.currentPath);

  switch (global.currentPath) {
    case '/':
    case '/index.html':
      console.log('Calling displayPopularMovies()');
      console.log('Calling displaySlider()');
      displaySlider();
      displayPopularMovies();
      break;
    case '/shows.html':
      console.log('Calling displayPopularShows()');
      displayPopularShows();
      break;
    case '/tv-details.html':
      console.log('Calling displayShowDetails()');
      displayShowDetails();
      break;
    case '/movie-details.html':
      console.log('Calling displayMovieDetails()');
      displayMovieDetails();
      break;
    case '/search.html':
      console.log('Calling search()');
      search();
      break;
  }
  highlightActiveLink();
}
document.addEventListener('DOMContentLoaded', init);
