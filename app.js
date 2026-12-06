'use strict';
const field = id => document.getElementById(id);
const endpoint = 'https://api.unsplash.com/search/photos';
function xhr(url, authorization) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('GET', url);
    request.setRequestHeader('Authorization', authorization);
    request.responseType = 'json';
    request.timeout = 15000;
    request.onload = () => request.status === 200 ? resolve(request.response) :
      reject(new Error('Unsplash returned HTTP ' + request.status));
    request.onerror = request.ontimeout = () => reject(new Error('Request could not reach Unsplash.'));
    request.send();
  });
}
function parse(response) {
  if (!response.ok) throw new Error('Unsplash returned HTTP ' + response.status);
  return response.json();
}
function promiseFetch(url, authorization) {
  return fetch(url, { headers: { Authorization: authorization } }).then(parse);
}
async function asyncFetch(url, authorization) {
  const response = await fetch(url, { headers: { Authorization: authorization } });
  return await parse(response);
}
function render(photos) {
  for (const photo of photos) {
    const figure = document.createElement('figure');
    const image = document.createElement('img');
    image.src = photo.urls.small;
    image.alt = photo.alt_description || 'Unsplash photograph';
    image.loading = 'lazy';
    const caption = document.createElement('figcaption');
    const author = document.createElement('a');
    const profile = new URL(photo.user.links.html);
    profile.searchParams.set('utm_source', 'cpit405_lab7');
    profile.searchParams.set('utm_medium', 'referral');
    author.href = profile.href;
    author.textContent = photo.user.name;
    const unsplash = document.createElement('a');
    unsplash.href = 'https://unsplash.com/?utm_source=cpit405_lab7&utm_medium=referral';
    unsplash.textContent = 'Unsplash';
    caption.append('Photo by ', author, ' on ', unsplash);
    figure.append(image, caption);
    field('results').append(figure);
  }
}
field('search').addEventListener('submit', async event => {
  event.preventDefault();
  const query = field('query').value.trim();
  const key = field('key').value.trim();
  if (!query || !key) { field('status').textContent = 'Enter an access key and a search term.'; return; }
  const button = event.currentTarget.querySelector('button');
  button.disabled = true;
  field('results').replaceChildren();
  field('status').textContent = 'Searching…';
  const url = endpoint + '?' + new URLSearchParams({ query, per_page: '12' });
  const methods = { xhr, promise: promiseFetch, async: asyncFetch };
  try {
    const data = await methods[field('method').value](url, 'Client-ID ' + key);
    render(data.results);
    field('status').textContent = data.results.length ? data.results.length + ' photos shown.' : 'No photos found.';
  } catch (error) { field('status').textContent = error.message; }
  finally { button.disabled = false; }
});
