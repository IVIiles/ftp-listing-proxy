// server.js
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');

const app = express();
app.use(cors());

const FOLDER_URL = 'http://milesftp.free.fr/partage/';

app.get('/files', async (req, res) => {
    try {
        const { data: html } = await axios.get(FOLDER_URL, {
            timeout: 10000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; File-List-Proxy/1.0)'
            }
        });

        const $ = cheerio.load(html);
        const files = [];

        // Parcourt tous les liens <a>
        $('a').each((i, elem) => {
            const href = $(elem).attr('href');
            const text = $(elem).text().trim();

            // Ignore les dossiers (finissent par /) et les liens spéciaux
            if (href && !href.endsWith('/') && href !== '../' && href !== '?C=N;O=D' && href !== '?C=M;O=A' && href !== '?C=S;O=A' && href !== '?C=D;O=A') {
                // On garde uniquement le nom du fichier (pas le chemin complet)
                const filename = href.split('/').pop();
                if (filename && filename !== '') {
                    files.push(filename);
                }
            }
        });

        // Supprime les doublons et trie
        const uniqueFiles = [...new Set(files)].sort();

        res.json(uniqueFiles);
    } catch (error) {
        console.error('Erreur lors de la récupération du listing FTP:', error.message);
        res.status(500).json({ error: 'Impossible de récupérer la liste des fichiers', details: error.message });
    }
});

// Route racine (optionnelle)
app.get('/', (req, res) => {
    res.json({ message: 'Proxy listing FTP fonctionnel. Utilisez /files' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Serveur listing FTP démarré sur le port ${PORT}`);
});