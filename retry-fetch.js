async function fetchWithRetry(url, options = {}, maxRetries = 3) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      if (response.status >= 500 && response.status < 600) {
        lastError = new Error(`Erreur serveur : HTTP ${response.status}`);
        console.warn(`Tentative ${attempt}/${maxRetries} échouée (${response.status})...`);
      } else {
        return response;
      }
    } catch (error) {
      lastError = error;
      console.warn(`Tentative ${attempt}/${maxRetries} échouée (réseau)...`);
    }

    if (attempt < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  throw lastError;
}

// Exemple d'utilisation
fetchWithRetry('https://jsonplaceholder.typicode.com/posts/1', {}, 3)
  .then(response => response.json())
  .then(data => console.log('Données reçues :', data))
  .catch(error => console.error('Échec final :', error));