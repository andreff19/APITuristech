/**
 * Testes Unitários e de Integração Básicos
 * Pode ser executado com npx tsx tests/test_api.ts
 */

async function runTests() {
  console.log('🧪 Iniciando testes da API...');
  const baseUrl = 'http://localhost:3000/api/destinations';

  try {
    // 1. Teste de Listagem
    const resList = await fetch(baseUrl);
    if (resList.ok) {
      console.log('✅ Teste Listar: Sucesso');
    } else {
      console.log('❌ Teste Listar: Falha');
    }

    // 2. Teste de Criação
    const resCreate = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Destino Teste',
        description: 'Descrição de teste',
        location: 'Local de Teste',
        type: 'cidade'
      })
    });
    
    if (resCreate.status === 201) {
      const data = await resCreate.json();
      console.log('✅ Teste Criar: Sucesso');

      // 3. Teste de Avaliação
      const resRate = await fetch(`${baseUrl}/${data.id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stars: 5 })
      });
      if (resRate.ok) console.log('✅ Teste Avaliar: Sucesso');

      // Limpeza
      await fetch(`${baseUrl}/${data.id}`, { method: 'DELETE' });
    } else {
      console.log('❌ Teste Criar: Falha', await resCreate.text());
    }

    console.log('🚀 Todos os testes concluídos!');
  } catch (err) {
    console.error('❌ Erro durante os testes. Certifique-se de que o servidor está rodando em http://localhost:3000');
  }
}

// Rodar se for chamado diretamente
if (process.argv[1].endsWith('test_api.ts')) {
  runTests();
}
