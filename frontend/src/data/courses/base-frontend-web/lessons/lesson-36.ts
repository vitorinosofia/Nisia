import type { Aula } from '../../../../types/tracks';
import { falhaFuncao, rodarFuncao } from '../../runner';

export const lesson36: Aula = {
  id: 'fe-lab-projeto',
  titulo: 'Projeto final · Mini plataforma de cursos',
  duracaoMin: 35,
  resumo:
    'Integre catálogo, módulos, aulas e progresso em uma mini plataforma completa, com cálculo seguro de porcentagem e estados vazios.',
  secoes: [
    {
      titulo: 'Arquitetura mínima do projeto',
      texto:
        'Modele o catálogo em níveis: curso contém módulos, módulo contém aulas e cada aula possui um identificador único. O progresso deve ser derivado dos IDs concluídos, evitando guardar uma porcentagem que possa ficar desatualizada.',
    },
    {
      titulo: 'Cálculo de progresso confiável',
      texto:
        'Divida a quantidade de aulas concluídas pelo total disponível e multiplique por 100. Antes do cálculo, valide se o total é maior que zero, armazene IDs únicos e limite o resultado entre 0 e 100 para impedir valores impossíveis.',
      codigoExemplo:
        'function calcularPercentualCurso(concluidas: number, total: number): number {\n  if (total <= 0) return 0;\n  const percentual = (concluidas / total) * 100;\n  return Math.max(0, Math.min(100, Math.round(percentual)));\n}',
    },
    {
      titulo: 'Estados vazios e retomada',
      texto:
        'Quando não houver aulas ou progresso, a interface deve explicar a situação em vez de mostrar 0% sem contexto. Ao retornar à plataforma, carregue os IDs concluídos e recalcule o progresso para que a tela reflita os dados atuais.',
    },
  ],
  checkpoint: [
    'Representar curso, módulos e aulas com dados consistentes',
    'Calcular progresso sem inconsistências ou divisão por zero',
    'Limitar o percentual ao intervalo de 0 a 100',
    'Exibir estados vazios e permitir continuar uma aula',
  ],
  desafio: {
    linguagem: 'typescript',
    enunciado: 'Implemente calcularPercentualCurso(concluidas, total) retornando 0..100.',
    codigoInicial: 'function calcularPercentualCurso(concluidas, total) {\n  // seu código aqui\n}',
    dicas: ['Clamp entre 0 e 100 e trate total <= 0.'],
    validar: (codigo) => {
      const fn = rodarFuncao(codigo, 'calcularPercentualCurso');
      if (typeof fn !== 'function') return falhaFuncao('calcularPercentualCurso');
      const out = Number((fn as (c: number, t: number) => unknown)(6, 6));
      return [{ passou: out === 100, descricao: `Esperado: 100 | Recebido: ${out}` }];
    },
  },
};