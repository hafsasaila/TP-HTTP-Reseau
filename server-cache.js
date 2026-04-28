const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

/**
 * TP 5 : Configuration des headers de cache HTTP
 */

// 1. Image : mise en cache longue durée (1 an)
// On utilise 'immutable' car le contenu ne changera jamais sous ce nom
app.get('/image.png', (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(path.join(__dirname, 'image.png'));
});

// 2. CSS : mise en cache moyenne durée (1 semaine)
app.get('/style.css', (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.sendFile(path.join(__dirname, 'style.css'));
});

// 3. JS : mise en cache avec revalidation obligatoire
// Le navigateur garde le fichier 24h, mais doit vérifier si une version 
// plus récente existe après ce délai (must-revalidate).
app.get('/script.js', (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=86400, must-revalidate');
    res.sendFile(path.join(__dirname, 'script.js'));
});

// 4. Page d'accueil (index.html)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`✅ Serveur de test de cache démarré sur http://localhost:${PORT}`);
    console.log(`🚀 Testez les headers avec la commande : curl -I http://localhost:${PORT}/image.png`);
});