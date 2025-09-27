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
        const response = await axios.get(FOLDER_URL, {
            timeout: 15000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
                'Accept-Encoding': 'gzip, deflate',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1'
            },
            // Désactive la redirection automatique si nécessaire (Free ne redirige pas ici)
            maxRedirects: 3
        });

        const $ = cheerio.load(response.data);
        const files = [];

        $('a').each((i, elem) => {
            const href = $(elem).attr('href');
            if (!href) return;

            // Ignore les liens de navigation (Parent Directory, tri, etc.)
            if (href === '../' || href.startsWith('?')) return;
            if (href.endsWith('/')) return; // ignore les dossiers

            const filename = href.split('/').pop();
            if (filename && filename !== '') {
                files.push(decodeURIComponent(filename)); // au cas où il y a des %20
            }
        });

        const uniqueFiles = [...new Set(files)].sort();
        res.json(uniqueFiles);
    } catch (error) {
        console.error('Erreur détaillée :', error.message);
        if (error.response) {
            console.error('Statut HTTP :', error.response.status);
            console.error('Réponse du serveur :', error.response.data?.substring(0, 200));
        }
        res.status(500).json({
            error: 'Impossible de récupérer la liste des fichiers',
            details: error.message
        });
    }
});

app.get('/', (req, res) => {
    res.json({ message: 'Proxy listing FTP fonctionnel. Utilisez /files' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Serveur démarré sur le port ${PORT}`);
});
