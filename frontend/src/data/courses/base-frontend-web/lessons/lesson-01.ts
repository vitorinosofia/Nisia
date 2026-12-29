import type { Aula } from '../../../../types/tracks';

export const lesson01: Aula = {
  id: 'fe-m1-l1',
  tipoAtividade: 'aula',
  titulo: '01 · O que é desenvolvimento web? Como a internet funciona?',
  duracaoMin: 12,
  resumo:
    'Entenda internet, web, navegador, cliente, servidor, HTTP/HTTPS e o papel do front-end.',
  secoes: [
    {
      titulo: 'Internet, web e navegador',
      texto:
        'Internet é uma rede mundial que conecta dispositivos. A World Wide Web (web) é um dos serviços que funciona sobre essa rede: ela permite acessar documentos e aplicações por meio de endereços e links. O navegador, como Chrome ou Firefox, solicita recursos e apresenta o resultado.',
    },
    {
      titulo: 'Cliente e servidor',
      texto:
        'O navegador atua como cliente: faz uma solicitação. Um servidor é um computador ou serviço que recebe solicitações e devolve recursos, como HTML, CSS, JavaScript, imagens ou dados. A comunicação costuma usar HTTP ou HTTPS. HTTPS protege a comunicação com criptografia.',
    },
    {
      titulo: 'O que é front-end?',
      texto:
        'Front-end é a parte da aplicação com a qual a pessoa interage diretamente. HTML estrutura, CSS apresenta visualmente e JavaScript adiciona comportamento. Back-end cuida de regras e serviços executados no servidor; banco de dados armazena informações.',
    },
    {
      titulo: 'O que acontece ao acessar um site?',
      texto:
        'De forma simplificada, o navegador interpreta o endereço, localiza o servidor, solicita os recursos e interpreta HTML, CSS e JavaScript para montar a página. Aplicações reais podem envolver cache, APIs, autenticação e várias outras etapas.',
      codigoExemplo:
        '<main style="font-family:system-ui,sans-serif;padding:16px;border:1px solid #1F1F1F;border-radius:14px;background:#FFFDFA;">\n  <p style="margin:0;font-size:12px;font-weight:700;color:#6B0F62;">STATUS 200 · HTML ENTREGUE</p>\n  <h2 style="margin:6px 0 4px;font-size:20px;">Resposta do servidor</h2>\n  <p style="margin:0;color:#57454F;">O navegador recebeu este documento e montou a tela.</p>\n</main>',
      codeLanguage: 'html',
      preview: { enabled: true, language: 'html', editable: true, height: 150 },
    },
  ],
  checkpoint: [
    'Diferenciar internet (infraestrutura de redes) de web (serviço sobre a rede)',
    'Explicar o papel do cliente, do servidor e do HTTPS',
    'Atividade prática: desenhe o caminho de quem abre uma página e envia um formulário, identificando cliente, servidor e dados enviados',
  ],
  perguntaProva: {
    enunciado: 'Qual é a diferença entre internet e web?',
    opcoes: [
      'Internet é a infraestrutura de redes conectadas; web é um serviço que usa essa infraestrutura para disponibilizar páginas e aplicações.',
      'Internet e web são sinônimos perfeitos e o HTTPS substitui o servidor.',
      'Web é o cabo físico submarino e a internet é apenas o código HTML.',
    ],
    correta: 0,
    explicacao:
      'Internet é a infraestrutura de redes conectadas; web é um serviço que utiliza essa infraestrutura para disponibilizar páginas e aplicações.',
  },
  midia: { audioDuracao: '4 min' },
};