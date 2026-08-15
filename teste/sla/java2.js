document.addEventListener('DOMContentLoaded', () => {
    const formTarefa = document.getElementById('form-tarefa');
    const listaTarefas = document.getElementById('lista-tarefas');
    const filtroStatus = document.getElementById('filtro-status');
    const filtroCategoria = document.getElementById('filtro-categoria');

    let tarefasLocais = [];

    // ETAPA 10: Carregar tarefas do backend
    async function carregarTarefas() {
        try {
            const resposta = await fetch('/tarefas');
            tarefasLocais = await resposta.json();
            renderizarTarefas();
        } catch (erro) {
            console.error('Erro ao carregar tarefas:', erro);
        }
    }

    // ETAPAS 10, 11, 14, 17, 18, 19: Renderização e Ordenação
    function renderizarTarefas() {
        listaTarefas.innerHTML = '';

        // ETAPA 11: Ordenação por data (mais próxima para mais distante)
        let tarefasFiltradas = [...tarefasLocais].sort((a, b) => {
            const dataA = new Date(`${a.data}T${a.horario || '00:00'}`);
            const dataB = new Date(`${b.data}T${b.horario || '00:00'}`);
            return dataA - dataB;
        });

        // ETAPA 17: Filtro por Status
        const statusVal = filtroStatus.value;
        if (statusVal === 'Pendentes') {
            tarefasFiltradas = tarefasFiltradas.filter(t => !t.concluida);
        } else if (statusVal === 'Concluídas') {
            tarefasFiltradas = tarefasFiltradas.filter(t => t.concluida);
        }

        // ETAPA 18: Filtro por Categoria
        const catVal = filtroCategoria.value;
        if (catVal !== 'Todas') {
            tarefasFiltradas = tarefasFiltradas.filter(t => t.categoria === catVal);
        }

        if (tarefasFiltradas.length === 0) {
            listaTarefas.innerHTML = '<p>Nenhuma tarefa encontrada.</p>';
            return;
        }

        tarefasFiltradas.forEach(tarefa => {
            const card = document.createElement('div');
            card.className = `card prioridade-${tarefa.prioridade} ${tarefa.concluida ? 'concluida' : ''}`;

            // Formatando data para DD/MM/AAAA
            const [ano, mes, dia] = tarefa.data.split('-');
            const dataFormatada = `${dia}/${mes}/${ano}`;

            card.innerHTML = `
                <h3>${tarefa.titulo}</h3>
                <p>${tarefa.descricao}</p>
                <p><strong>Data:</strong> ${dataFormatada} ${tarefa.horario ? `- ${tarefa.horario}` : ''}</p>
                <p><strong>Categoria:</strong> ${tarefa.categoria}</p>
                <p><strong>Prioridade:</strong> ${tarefa.prioridade}</p>
                <p><strong>Status:</strong> ${tarefa.concluida ? 'Concluída' : 'Pendente'}</p>
                <div class="card-actions">
                    <button class="btn-concluir" onclick="alternarConcluir(${tarefa.id})">
                        ${tarefa.concluida ? 'Desmarcar' : 'Concluir'}
                    </button>
                    <button class="btn-excluir" onclick="excluirTarefa(${tarefa.id})">Excluir</button>
                </div>
            `;

            listaTarefas.appendChild(card);
        });
    }

    // ETAPAS 6 & 7: Capturar e Enviar Tarefa
    formTarefa.addEventListener('submit', async (e) => {
        e.preventDefault();

        const novaTarefa = {
            titulo: document.getElementById('titulo').value,
            descricao: document.getElementById('descricao').value,
            data: document.getElementById('data').value,
            horario: document.getElementById('horario').value,
            categoria: document.getElementById('categoria').value,
            prioridade: document.getElementById('prioridade').value
        };

        try {
            const resposta = await fetch('/tarefas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(novaTarefa)
            });

            if (resposta.ok) {
                formTarefa.reset();
                carregarTarefas();
            } else {
                const erro = await resposta.json();
                alert(`Erro: ${erro.error}`);
            }
        } catch (erro) {
            console.error('Erro ao salvar tarefa:', erro);
        }
    });

    // ETAPAS 12 & 13: Alternar Conclusão (PUT)
    window.alternarConcluir = async (id) => {
        try {
            const resposta = await fetch(`/tarefas/${id}`, { method: 'PUT' });
            if (resposta.ok) {
                carregarTarefas();
            }
        } catch (erro) {
            console.error('Erro ao alterar status:', erro);
        }
    };

    // ETAPAS 15 & 16: Excluir Tarefa (DELETE)
    window.excluirTarefa = async (id) => {
        try {
            const resposta = await fetch(`/tarefas/${id}`, { method: 'DELETE' });
            if (resposta.ok) {
                carregarTarefas();
            }
        } catch (erro) {
            console.error('Erro ao excluir tarefa:', erro);
        }
    };

    // Listeners de filtro
    filtroStatus.addEventListener('change', renderizarTarefas);
    filtroCategoria.addEventListener('change', renderizarTarefas);

    // Carga inicial
    carregarTarefas();
});