# Chapitre 6 : Le Protocole HTTP – Réponses aux Travaux Pratiques

---

## TP 1 : Exploration avec les DevTools

### 1.2 – Observer une requête simple (https://httpbin.org/get)

- **Code de statut :** `200 OK`
- **Headers de requête envoyés (exemples courants) :**
  - `Host: httpbin.org`
  - `User-Agent: Mozilla/5.0 ...`
  - `Accept: text/html,application/xhtml+xml,...`
  - `Accept-Language: fr-FR,fr;q=0.9`
  - `Connection: keep-alive`
- **Content-Type de la réponse :** `application/json`

---

### 1.4 – Tableau des codes de statut

| URL | Méthode | Code | Content-Type |
|-----|---------|------|--------------|
| httpbin.org/get | GET | 200 | application/json |
| httpbin.org/post | POST | 200 | application/json |
| httpbin.org/status/201 | GET | 201 | text/html; charset=utf-8 |

> **Notes sur les redirections :**
> - `httpbin.org/status/404` → `404 Not Found`
> - `httpbin.org/status/500` → `500 Internal Server Error`
> - `httpbin.org/redirect/3` → `302 Found` (3 redirections successives, se termine sur `200`)

---

## TP 2 : Maîtrise de cURL

### 2.1 – Différence entre `-i` et `-v`

| Option | Description |
|--------|-------------|
| `-i` | Affiche **les headers de réponse** suivis du corps de la réponse. Utile pour voir le statut et les métadonnées sans bruit. |
| `-v` | Mode **verbose** : affiche tout — headers de requête envoyés, headers de réponse reçus, handshake TLS, redirections. Idéal pour le débogage complet. |

---

### 2.5 – Exercice avancé : commande cURL complète

```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -H "X-Custom-Header: MonHeader" \
  -d '{"action": "test", "value": 42}' \
  -i \
  https://httpbin.org/post
```

**Explication des options :**
- `-X POST` : définit la méthode HTTP
- `-H "Content-Type: application/json"` : indique que le body est du JSON
- `-H "X-Custom-Header: MonHeader"` : header personnalisé
- `-d '{"action": "test", "value": 42}'` : corps de la requête
- `-i` : affiche les headers de réponse

---

## TP 3 : API REST avec JavaScript

### Exercice pratique – `fetchWithRetry`

```javascript
async function fetchWithRetry(url, options = {}, maxRetries = 3) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      // Erreur serveur (5xx) → on réessaie
      if (response.status >= 500 && response.status < 600) {
        lastError = new Error(`Erreur serveur : HTTP ${response.status}`);
        console.warn(`Tentative ${attempt}/${maxRetries} échouée (${response.status}). Nouvelle tentative...`);
      } else {
        // Succès ou erreur client (4xx) → on retourne directement
        return response;
      }
    } catch (error) {
      // Erreur réseau (pas de réponse du tout)
      lastError = error;
      console.warn(`Tentative ${attempt}/${maxRetries} échouée (réseau). Nouvelle tentative...`);
    }

    // Attendre 1 seconde avant la prochaine tentative (sauf si c'est la dernière)
    if (attempt < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  throw lastError;
}

// Utilisation
fetchWithRetry('https://jsonplaceholder.typicode.com/posts/1', {}, 3)
  .then(response => response.json())
  .then(data => console.log('Données reçues :', data))
  .catch(error => console.error('Échec après toutes les tentatives :', error));
```

---

## TP 4 : Analyse des Headers de Sécurité

### Tableau d'analyse de sites

| Site | HSTS | X-Frame-Options | CSP | Note |
|------|------|-----------------|-----|------|
| github.com | ✅ `max-age=31536000; includeSubdomains; preload` | ✅ `deny` | ✅ Présent (politique stricte) | A+ |
| google.com | ✅ `max-age=31536000` | ⚠️ Absent (utilise CSP frame-ancestors) | ✅ Présent | A |
| example.com | ❌ Absent | ❌ Absent | ❌ Absent | F |

> **Remarque :** Les valeurs exactes peuvent varier selon la date de test. Utilisez [securityheaders.com](https://securityheaders.com) pour une analyse en temps réel.

---

## TP 5 : Cache HTTP

### Exercice – Configuration des headers de cache par type de fichier

```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Test Cache HTTP</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <img src="image.png" alt="Image de test">
  <script src="script.js"></script>
</body>
</html>
```

**Configuration serveur recommandée (exemple avec un serveur Express Node.js) :**

```javascript
const express = require('express');
const app = express();

// Image : mise en cache longue durée (1 an)
app.get('/image.png', (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(__dirname + '/image.png');
});

// CSS : mise en cache moyenne durée (1 semaine)
app.get('/style.css', (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=604800');
  res.sendFile(__dirname + '/style.css');
});

// JS : mise en cache avec revalidation
app.get('/script.js', (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=86400, must-revalidate');
  res.sendFile(__dirname + '/script.js');
});

app.listen(3000);
```

**Résumé des stratégies :**

| Fichier | Cache-Control | Justification |
|---------|---------------|---------------|
| `image.png` | `max-age=31536000, immutable` | Les images changent rarement ; cache 1 an |
| `style.css` | `max-age=604800` | Peut changer, cache 1 semaine |
| `script.js` | `max-age=86400, must-revalidate` | Revalidation après 24h pour éviter les bugs |

---

## Exercices Récapitulatifs

### Exercice 1 : Client HTTP minimaliste

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Client HTTP</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; }
    textarea, input, select { width: 100%; margin: 6px 0; padding: 8px; box-sizing: border-box; }
    pre { background: #f4f4f4; padding: 15px; overflow-x: auto; border-radius: 4px; }
    button { padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>Client HTTP</h1>

  <label>URL :
    <input type="text" id="url" value="https://jsonplaceholder.typicode.com/posts/1">
  </label>

  <label>Méthode :
    <select id="method">
      <option>GET</option>
      <option>POST</option>
      <option>PUT</option>
      <option>DELETE</option>
    </select>
  </label>

  <label>Body (JSON) :
    <textarea id="body" rows="5" placeholder='{"title": "test"}'></textarea>
  </label>

  <button onclick="sendRequest()">Envoyer</button>

  <h2>Réponse</h2>
  <p><strong>Statut :</strong> <span id="status">-</span></p>
  <h3>Headers :</h3>
  <pre id="headers">-</pre>
  <h3>Corps :</h3>
  <pre id="body-response">-</pre>

  <script>
    async function sendRequest() {
      const url = document.getElementById('url').value;
      const method = document.getElementById('method').value;
      const bodyValue = document.getElementById('body').value;

      const options = { method, headers: { 'Content-Type': 'application/json' } };
      if (method !== 'GET' && bodyValue) options.body = bodyValue;

      try {
        const response = await fetch(url, options);
        document.getElementById('status').textContent = `${response.status} ${response.statusText}`;

        // Afficher les headers
        let headersText = '';
        response.headers.forEach((value, key) => headersText += `${key}: ${value}\n`);
        document.getElementById('headers').textContent = headersText;

        // Afficher le corps
        const data = await response.text();
        try {
          document.getElementById('body-response').textContent = JSON.stringify(JSON.parse(data), null, 2);
        } catch {
          document.getElementById('body-response').textContent = data;
        }
      } catch (error) {
        document.getElementById('status').textContent = `Erreur : ${error.message}`;
      }
    }
  </script>
</body>
</html>
```

---

### Exercice 2 : Questions théoriques

**1. Quelle est la différence entre `no-cache` et `no-store` ?**

| Directive | Comportement |
|-----------|--------------|
| `no-cache` | Le navigateur **peut stocker** la réponse en cache, mais doit **revalider** auprès du serveur avant de l'utiliser (via `ETag` ou `Last-Modified`). Si le serveur répond `304 Not Modified`, le cache est réutilisé. |
| `no-store` | Le navigateur **ne stocke rien** du tout, ni en cache disque ni en mémoire. Chaque requête repart du serveur. Utilisé pour les données sensibles (données bancaires, médicales). |

---

**2. Pourquoi POST n'est-il pas idempotent ?**

POST **n'est pas idempotent** car chaque appel crée une nouvelle ressource ou produit un effet différent.  
Exemple : envoyer deux fois `POST /orders` crée deux commandes distinctes.  
À l'inverse, `PUT /orders/1` appelé plusieurs fois modifie toujours la même ressource avec le même résultat → **idempotent**.

---

**3. Que se passe-t-il si le serveur renvoie un code 301 ?**

`301 Moved Permanently` indique que la ressource a **définitivement changé d'URL**.  
- Le navigateur est redirigé vers la nouvelle URL fournie dans le header `Location`.
- Cette redirection est **mise en cache** de façon permanente : les prochaines requêtes iront directement vers la nouvelle URL sans repasser par l'ancienne.
- Les moteurs de recherche transfèrent le "link juice" vers la nouvelle URL.

---

**4. À quoi sert le header `Origin` ?**

Le header `Origin` est envoyé par le navigateur lors d'une requête **cross-origin** (CORS) ou d'un formulaire POST. Il indique **d'où provient la requête** (schéma + domaine + port).  
Exemple : `Origin: https://monsite.com`  
Le serveur utilise cette information pour décider d'autoriser ou non la requête via le header `Access-Control-Allow-Origin`. Il protège contre les attaques **CSRF** et les requêtes cross-origin non autorisées.

---

**5. Pourquoi utiliser `HttpOnly` sur les cookies de session ?**

L'attribut `HttpOnly` interdit l'accès au cookie via **JavaScript** (donc `document.cookie` ne peut pas le lire).  
Cela protège contre les attaques **XSS (Cross-Site Scripting)** : même si un attaquant injecte du code JS malveillant dans la page, il ne pourra pas voler le cookie de session et usurper l'identité de l'utilisateur.  
À combiner avec `Secure` (cookie transmis uniquement en HTTPS) et `SameSite=Strict` (protection CSRF).
