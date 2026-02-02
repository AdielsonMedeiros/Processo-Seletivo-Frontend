const API_URL = 'http://localhost:8080';

document.addEventListener('DOMContentLoaded', () => {
    const hoje = new Date().toISOString().split('T')[0];
    document.getElementById('dataVenda').value = hoje;
    document.getElementById('dataFim').value = hoje;

    const trintaDiasAtras = new Date();
    trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);
    document.getElementById('dataInicio').value = trintaDiasAtras.toISOString().split('T')[0];
});

document.getElementById('formVenda').addEventListener('submit', async (e) => {
    e.preventDefault();

    const venda = {
        dataVenda: document.getElementById('dataVenda').value,
        valor: parseFloat(document.getElementById('valor').value),
        vendedorId: parseInt(document.getElementById('vendedorId').value),
        vendedorNome: document.getElementById('vendedorNome').value
    };

    try {
        const response = await fetch(`${API_URL}/vendas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(venda)
        });

        const mensagemDiv = document.getElementById('mensagem');

        if (response.ok) {
            const data = await response.json();
            mensagemDiv.textContent = `Venda cadastrada com sucesso! ID: ${data.id}`;
            mensagemDiv.className = 'mensagem sucesso';
            document.getElementById('formVenda').reset();
            document.getElementById('dataVenda').value = new Date().toISOString().split('T')[0];
        } else {
            mensagemDiv.textContent = 'Erro ao cadastrar venda';
            mensagemDiv.className = 'mensagem erro';
        }
    } catch {
        const mensagemDiv = document.getElementById('mensagem');
        mensagemDiv.textContent = 'Erro de conexao com o servidor';
        mensagemDiv.className = 'mensagem erro';
    }
});

document.getElementById('formRelatorio').addEventListener('submit', async (e) => {
    e.preventDefault();

    const dataInicio = document.getElementById('dataInicio').value;
    const dataFim = document.getElementById('dataFim').value;

    try {
        const response = await fetch(
            `${API_URL}/vendas/vendedores?dataInicio=${dataInicio}&dataFim=${dataFim}`
        );

        const relatorioDiv = document.getElementById('relatorio');

        if (response.ok) {
            const data = await response.json();

            if (data.length === 0) {
                relatorioDiv.innerHTML = '<p class="sem-dados">Nenhum vendedor encontrado</p>';
            } else {
                let html = `
                    <table>
                        <thead>
                            <tr>
                                <th>Vendedor</th>
                                <th>Total de Vendas</th>
                                <th>Media Diaria</th>
                            </tr>
                        </thead>
                        <tbody>
                `;

                data.forEach(v => {
                    html += `
                        <tr>
                            <td>${v.nome}</td>
                            <td>${v.totalVendas}</td>
                            <td>${v.mediaVendasDiarias.toFixed(2)}</td>
                        </tr>
                    `;
                });

                html += '</tbody></table>';
                relatorioDiv.innerHTML = html;
            }
        } else {
            relatorioDiv.innerHTML = '<p class="sem-dados">Erro ao buscar relatorio</p>';
        }
    } catch {
        document.getElementById('relatorio').innerHTML = '<p class="sem-dados">Erro de conexao</p>';
    }
});
