// server.js

// Importa os módulos q a gnt vai usar
const express = require('express');
const mysql = require('mysql2'); // Pra conectar no banco de dados MySQL
const path = require('path'); // Pra lidar com caminhos de arquivos
const cors = require('cors'); // Pra n dar erro de CORS entre o front e o back

const app = express();
const PORT = 3000; // Define a porta do servidor, n muda isso

// --- Configuração do Banco de Dados ---
// Vamo conectar no banco. Lembra de mudar o user e a senha se precisar
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', 
    password: 'ifsp', 
    database: 'rpg_database' 
});

db.connect(err => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err);
        return;
    }
    console.log('Conectado ao banco de dados MySQL.');
});

app.use(cors()); // Permite requisições de outras origens (importante pro dev)
app.use(express.json()); // Transforma o corpo das req em JSON
// Serve arquivos estáticos da pasta Front-End. O path.join é pra n dar erro de caminho
app.use(express.static(path.join(__dirname, '..', 'Front-End'))); 

// --- Rotas de Páginas (pra mostrar os HTMLs) ---
// A rota raiz (http://localhost:3000) vai pro login
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'Front-End', 'Login', 'index.html'));
});

// A rota /list vai pra página da lista de fichas
app.get('/list', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'Front-End', 'List', 'list.html'));
});

// A rota /ficha vai pra página de uma ficha específica
app.get('/ficha', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'Front-End', 'Ficha', 'ficha.html'));
});

// A rota /inicio vai pra Home
app.get('/inicio', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'Front-End', 'Home', 'home.html'));
});

// ---------------- ROTAS DA API PARA FICHAS ----------------

// A gente precisa arrumar essa parte. O banco q a gnt combinou n guarda os dados como JSON.
// Vamo mudar pra salvar cada campo do jeito q a gnt definiu no banco.
// Vamo criar a rota de criação, atualização, busca e delete separadas pra ficar mais limpo.

// Rota pra CRIAR uma nova ficha (POST)
// Vai usar o payload q a gnt definiu no fichas-list.js pra criar uma ficha básica
app.post('/api/fichas', (req, res) => {
    // Pega os dados do corpo da requisição
    const { nome_personagem, nome_jogador, origem, classe, multiclasse, level,
            attrFOR, attrDES, attrCOST, attrINT, attrPRE,
            vida_atual, vida_max, sanidade_atual, sanidade_max,
            energia_atual, energia_max, ca_outros, move_m,
            proficiencias, habilidades, descricao, inventario,
            arma1_nome, arma1_dano, arma1_tipo, arma1_critico,
            arma2_nome, arma2_dano, arma2_tipo, arma2_critico } = req.body;

    // Comando SQL pra inserir no banco
    const sql = `
        INSERT INTO fichas (nome_personagem, nome_jogador, origem, classe, multiclasse, level,
                           attrFOR, attrDES, attrCOST, attrINT, attrPRE,
                           vida_atual, vida_max, sanidade_atual, sanidade_max,
                           energia_atual, energia_max, ca_outros, move_m,
                           proficiencias, habilidades, descricao, inventario,
                           arma1_nome, arma1_dano, arma1_tipo, arma1_critico,
                           arma2_nome, arma2_dano, arma2_tipo, arma2_critico)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    // Os valores q a gnt vai passar pro SQL
    const values = [
        nome_personagem, nome_jogador, origem, classe, multiclasse, level,
        attrFOR, attrDES, attrCOST, attrINT, attrPRE,
        vida_atual, vida_max, sanidade_atual, sanidade_max,
        energia_atual, energia_max, ca_outros, move_m,
        proficiencias, habilidades, descricao, inventario,
        arma1_nome, arma1_dano, arma1_tipo, arma1_critico,
        arma2_nome, arma2_dano, arma2_tipo, arma2_critico
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('Erro ao criar ficha:', err);
            return res.status(500).send('Erro ao criar ficha');
        }
        // Se deu bom, retorna o ID da nova ficha. Isso é importante pro front.
        res.status(201).json({ id: result.insertId });
    });
});

// Rota pra ATUALIZAR uma ficha existente (PUT)
// Vamo usar PUT pq é a convenção pra atualizar um recurso inteiro
app.put('/api/fichas/:id', (req, res) => {
    const { id } = req.params;
    const data = req.body;
    
    const sql = 'UPDATE fichas SET ? WHERE id = ?';
    db.query(sql, [data, id], (err, result) => {
        if (err) {
            console.error('Erro ao atualizar ficha:', err);
            return res.status(500).send('Erro ao atualizar ficha');
        }
        res.status(200).json({ message: 'Ficha atualizada com sucesso!' });
    });
});

// Rota pra BUSCAR TODAS as fichas (GET)
app.get('/api/fichas', (req, res) => {
    const sql = 'SELECT * FROM fichas';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Erro ao buscar fichas:', err);
            return res.status(500).send('Erro ao buscar fichas');
        }
        res.status(200).json(results);
    });
});

// Rota pra BUSCAR UMA ficha específica (GET)
app.get('/api/fichas/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'SELECT * FROM fichas WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Erro ao buscar ficha:', err);
            return res.status(500).send('Erro ao buscar ficha');
        }
        if (result.length === 0) {
            return res.status(404).send('Ficha não encontrada.');
        }
        res.status(200).json(result[0]);
    });
});

// Rota pra DELETAR uma ficha (DELETE)
app.delete('/api/fichas/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM fichas WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Erro ao deletar ficha:', err);
            return res.status(500).send('Erro ao deletar ficha');
        }
        if (result.affectedRows === 0) {
            return res.status(404).send('Ficha não encontrada.');
        }
        res.status(200).send('Ficha deletada com sucesso!');
    });
});

// Inicia o servidor e avisa qual porta tá rodando
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});