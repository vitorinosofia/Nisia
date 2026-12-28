import type { Aula } from '../../../../../types/tracks';

export const lesson01: Aula = {
  id: 'fe-m1-l1',
  tipoAtividade: 'aula',
  titulo: '01 · O que é desenvolvimento web? Como a internet funciona?',
  duracaoMin: 15,
  resumo:
    'Entenda cliente, servidor, DNS, HTTP e o papel do front-end antes de escrever a primeira linha de código.',
  secoes: [
    {
      titulo: '1. Introdução e contextualização',
      texto:
        'Desenvolvimento web é a prática de construir sistemas que rodam no navegador. No front-end, você cria a camada com que a pessoa interage: textos, botões, formulários, estados de carregamento e respostas visuais. Entender o caminho da requisição evita achar que o site "mágicamente" apareceu na tela.',
    },
    {
      titulo: '2. Conceito fundamental',
      texto:
        'Cliente é o programa que pede (geralmente o navegador: Chrome, Firefox, Safari). Servidor é um computador conectado à rede que guarda arquivos ou responde dados. DNS funciona como a agenda telefônica que traduz um domínio (ex.: nisia.app) para um endereço IP. HTTP/HTTPS é o idioma de conversa (requisição e resposta).',
    },
    {
      titulo: '3. Funcionamento na prática',
      texto:
        'Quando você digita um endereço: 1) o navegador consulta o DNS para achar o IP; 2) abre conexão segura via HTTPS; 3) envia um GET pedindo o HTML; 4) o servidor devolve o HTML e o navegador lê de cima para baixo, baixando CSS, JS e imagens em paralelo; 5) monta a árvore visual e exibe na tela.',
    },
    {
      titulo: '4. Exemplo prático (inspecionando o ciclo)',
      texto:
        'Embora o navegador esconda a rede atrás da interface, o resultado final é um documento renderizado. Abaixo há um cartão simples simulando a resposta visual de uma página estática.',
      codigoExemplo: `<main style="font-family:system-ui,sans-serif;padding:16px;border:1px solid #1F1F1F;border-radius:14px;background:#FFFDFA;">\n  <p style="margin:0;font-size:12px;font-weight:700;color:#6B0F62;">STATUS 200 · HTML ENTREGUE</p>\n  <h2 style="margin:6px 0 4px;font-size:20px;">Resposta do servidor</h2>\n  <p style="margin:0;color:#57454F;">O navegador recebeu este documento e montou a tela.</p>\n</main>`,
      codeLanguage: 'html',
      preview: { enabled: true, language: 'html', editable: true, height: 150 },
    },
  ],
  checkpoint: [
    'Diferenciar cliente (navegador) de servidor',
    'Explicar em uma frase o papel do DNS e do HTTPS',
    'Saber que o front-end roda no navegador, não substitui regras de segurança do servidor',
  ],
  perguntaProva: {
    enunciado:
      'Qual afirmação resume melhor a diferença entre cliente, servidor e segurança na web?',
    opcoes: [
      'O navegador (cliente) pede e exibe o conteúdo, o servidor responde e guarda dados, mas validações críticas de segurança não podem depender só do front-end.',
      'O DNS substitui o servidor para entregar o HTML e garante sozinho a criptografia da página.',
      'O front-end no navegador já protege regras de acesso e senhas sem necessidade de servidor.',
    ],
    correta: 0,
    explicacao:
      'O cliente faz a requisição e renderiza a interface, o DNS traduz o domínio para IP, o HTTPS protege o trajeto e as regras de segurança continuam exigindo validação no servidor.',
  },
  atividadeEscrita: {
    enunciado:
      'Explique em uma frase o papel do DNS e do HTTPS, e cite uma diferença prática entre navegador (cliente) e servidor.',
    placeholder:
      'Ex.: O DNS traduz o domínio para o IP, o HTTPS criptografa a troca de dados e o servidor valida regras que o navegador sozinho não deve garantir.',
    pontosChave: ['DNS', 'IP', 'HTTPS', 'cliente', 'servidor', 'segurança'],
  },
  midia: { audioDuracao: '4 min' },
};