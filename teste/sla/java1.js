const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const JSON_FILE = path.join(__dirname, 'tarefas.json');

// Middlewares
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Categorias e Prioridades válidas para validação
const CATEGORIAS_VALIDAS = ['Estudo', 'Trabalho', 'Pessoal', 'Evento', 'Outro'];
const PRIORIDADES_VALIDAS = ['Baixa', 'Média', 'Alta'];

// Função auxiliar para ler tarefas
function lerTarefas() {
    try {
        const data = fs.readFileSync(JSON_FILE, 'utf-8');
        return JSON.parse(data || '[]');
    } catch (error) {
        return [];
    }
}

// Função auxiliar para salvar tarefas
function salvarTarefas(tarefas) {
    fs.writeFileSync(JSON_FILE, JSON.stringify(tarefas, null, 2), 'utf-8');
}

// ETAPA 9: GET /tarefas - Buscar tarefas
app.get('/tarefas', (req, res) => {
    const tarefas = lerTarefas();
    res.json(tarefas);
});

// ETAPA 8 & 20: POST /tarefas - Criar tarefa com validação
app.post('/tarefas', (req, res) => {
    const { titulo, descricao, data, horario, categoria, prioridade } = req.body;

    // ETAPA 20: Validações
    if (!titulo || !data || !categoria || !prioridade) {
        return res.status(400).json({ error: 'Título, Data, Categoria e Prioridade são obrigatórios.' });
    }

    if (!CATEGORIAS_VALIDAS.includes(categoria)) {
        return res.status(400).json({ error: 'Categoria inválida.' });
    }

    if (!PRIORIDADES_VALIDAS.includes(prioridade)) {
        return res.status(400).json({ error: 'Prioridade inválida.' });
    }

    const tarefas = lerTarefas();

    const novaTarefa = {
        id: Date.now(), // Gera um ID único baseado no timestamp
        titulo,
        descricao: descricao || '',
        data,
        horario: horario || '',
        categoria,
        prioridade,
        concluida: false
    };

    tarefas.push(novaTarefa);
    salvarTarefas(tarefas);

    res.status(201).json(novaTarefa);
});

// ETAPA 13: PUT /tarefas/:id - Alternar status de conclusão
app.put('/tarefas/:id', (req, res) => {
    const id = Number(req.params.id);
    const tarefas = lerTarefas();
    const index = tarefas.findIndex(t => t.id === id);

    if (index === -1) {
        return res.status(404).json({ error: 'Tarefa não encontrada.' });
    }

    tarefas[index].concluida = !tarefas[index].concluida;
    salvarTarefas(tarefas);

    res.json(tarefas[index]);
});

// ETAPA 16: DELETE /tarefas/:id - Excluir tarefa
app.delete('/tarefas/:id', (req, res) => {
    const id = Number(req.params.id);
    let tarefas = lerTarefas();
    const tarefaExiste = tarefas.some(t => t.id === id);

    if (!tarefaExiste) {
        return res.status(404).json({ error: 'Tarefa não encontrada.' });
    }

    tarefas = tarefas.filter(t => t.id !== id);
    salvarTarefas(tarefas);

    res.json({ message: 'Tarefa excluída com sucesso.' });
});

// ETAPA 4: Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});