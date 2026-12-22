# Rede Segura: isso é golpe?

Ideia de projeto de extensão para prevenir golpes digitais em Uberaba, com um protótipo do bot que ela propõe: a pessoa cola uma mensagem suspeita e recebe o nível de risco, os sinais encontrados e o que fazer.

**[Abrir o protótipo](https://paulosoarespy.github.io/rede-segura-s1/)** · **[Slides da apresentação (PDF)](public/slides.pdf)**

Projeto de Introdução à Extensão, Bacharelado em Inteligência Artificial, UFTM, dezembro de 2026. O trabalho era propor um projeto de extensão, e a proposta não foi executada. O protótipo mostra como uma das frentes poderia funcionar.

## Problema e público

| Dado | Fonte citada nos slides |
| --- | --- |
| 2,26 milhões de casos de estelionato registrados no Brasil em 2025 | Anuário Brasileiro de Segurança Pública 2026 |
| 82% dos idosos já receberam tentativa de golpe virtual (SP) | Fundação Seade 2026 |
| 83,2% dos brasileiros têm medo de cair em golpes | FBSP/Datafolha 2026 |

O público prioritário são os idosos de Uberaba e seus familiares, estudantes da rede pública (como multiplicadores) e moradores com pouca familiaridade digital.

## A ideia do projeto

| Frente | O que faz |
| --- | --- |
| **Bot "Isso é golpe?"** | analisa mensagens suspeitas no WhatsApp e explica os sinais de risco |
| **Canal de alertas** | avisos revisados pela equipe sobre golpes em alta na região |
| **Oficinas práticas** | simulações com golpes reais em CRAS, escolas e grupos de idosos |
| **Multiplicadores** | jovens da rede pública ensinam a própria família |

As frentes formam um ciclo: o bot gera dados anônimos, os dados viram alertas, os alertas alimentam as oficinas. A base é a ideia de Paulo Freire de que extensão é diálogo, não transmissão: as oficinas partem dos golpes que cada pessoa já recebeu.

A proposta prevê 60 horas, de março a julho de 2027, em 6 etapas: diagnóstico, planejamento, protótipo e materiais, formação de jovens, oficinas na comunidade, avaliação e devolutiva. As metas são 80 participantes nas oficinas, 20 jovens multiplicadores e 5 materiais educativos.

## O protótipo

Cobre só a primeira frente, o bot, em uma página web no lugar do WhatsApp. **A análise é por regras e não usa IA**: ela procura palavras e expressões na mensagem. O bot proposto usaria processamento de linguagem natural.

```mermaid
flowchart LR
    A[Mensagem colada] --> B[Texto sem acento<br/>e em minúsculas]
    B --> C[Procura 7 sinais]
    C --> D[Regras R1 a R4<br/>em ordem]
    D --> E[Risco + sinais com o trecho<br/>+ o que fazer]
    E --> F[Pessoa decide]
```

Seis dos sinais são os do slide "Como o bot pensa". O sétimo, número novo, vem do exemplo do slide seguinte.

| Sinal | Exemplo de trecho |
| --- | --- |
| Diz ter trocado de número | "troquei de número" |
| Pede Pix ou dinheiro | "manda um Pix" |
| Pede senha ou código | "passar o código" |
| Link encurtado | "bit.ly/inss-regulariza" |
| Ameaça de bloqueio | "benefício será BLOQUEADO" |
| Promessa de prêmio | "Você foi sorteado" |
| Cria urgência | "Regularize agora" |

O risco sai da primeira regra que valer:

| Regra | Se | Risco |
| --- | --- | --- |
| R1 | pede senha ou código | Alto |
| R2 | 2 ou mais sinais | Alto |
| R3 | 1 sinal | Médio |
| R4 | nenhum sinal | Baixo |

Sinais e regras ficam em listas separadas do código que as percorre ([`src/detector.ts`](src/detector.ts)). Pedidos negados, como "não compartilhe o código", não contam como sinal.

### Mensagens de exemplo

São fictícias. Os testes conferem se o detector chega ao risco esperado em cada uma.

| Tecla | Mensagem | Risco |
| --- | --- | --- |
| `1` | Falso parente | Alto, por R2 |
| `2` | Falso banco | Alto, por R1 |
| `3` | Falso INSS | Alto, por R2 |
| `4` | Prêmio falso | Médio, por R3 |
| `5` | Código legítimo | Baixo, por R4 |
| `6` | Mensagem comum | Baixo, por R4 |

`R` limpa a conversa. No campo de texto, `enter` envia e `shift`+`enter` quebra a linha.

## Limitações

- **Deixa passar golpe:** "Sua encomenda foi taxada. Pague em https://correios-taxa.com" dá risco baixo, porque não tem nenhum dos 7 sinais.
- **Acusa mensagem comum:** "Qual é o código da sala?" dá risco alto, porque a regra não entende o contexto.
- **Só texto:** áudio, imagem e voz falsa feita com IA, citados na proposta, ficaram de fora.
- **Sem medida de acerto:** as regras só foram testadas com exemplos inventados, não com mensagens reais.

## Ética e LGPD

| Cuidado da proposta | No protótipo |
| --- | --- |
| Não pedir senha, código ou dados bancários | aviso na abertura da conversa |
| Análise indicativa, nunca prova de fraude | aviso em toda resposta; risco baixo não é tratado como garantia |
| Dados mínimos e anônimos | a análise roda no navegador, nada é enviado nem guardado |
| Revisão humana dos alertas | não se aplica, o canal de alertas não foi feito |
| Inclusão e vieses | não testado com o público |

## Além do escopo: versão com LLM

As duas primeiras limitações vêm de procurar palavras em vez de entender a mensagem. Um LLM poderia fazer essa leitura, com as regras atuais como segunda checagem.

| Camada | Tecnologia | Papel |
| --- | --- | --- |
| Canal | WhatsApp Business Platform | recebe a mensagem encaminhada |
| API | Python + FastAPI | recebe o texto e orquestra as etapas |
| Análise | LLM com saída estruturada (JSON) | devolve os sinais, cada um com o trecho que o justifica |
| Validação | Pydantic | rejeita resposta fora do formato e trecho que não está na mensagem |
| Segunda checagem | regras (estas, portadas para Python) | pedido de senha ou código nunca sai como risco baixo |
| Qualidade | conjunto de mensagens rotuladas (evals) | mede golpes perdidos e alarmes falsos |
| Entrega | Docker + GitHub Actions | empacota, testa e publica |

## Uso de IA no desenvolvimento

IA foi usada no desenvolvimento, da criação do protótipo aos refinamentos da interface com componentes do [shadcn/ui](https://ui.shadcn.com).

## Avaliação

Nota máxima em todos os critérios.

| Critério | Nota |
| --- | --- |
| Alinhamento com as diretrizes e princípios da extensão universitária | 0,5 / 0,5 |
| Articulação entre ensino, pesquisa e extensão | 0,5 / 0,5 |
| Relevância social | 0,5 / 0,5 |
| Organização, clareza, qualidade da redação e referências | 0,5 / 0,5 |
| Apresentação do projeto de extensão | 1,5 / 1,5 |
| **Total** | **3,5 / 3,5** |

Grupo: Cristopher Rômulo Marques, Otávio Morais Herédia, Paulo Henrique Soares e Sebastião Marques Silva Júnior. Disciplina ministrada pela Profa. Nayara Poliana Massa.

## Referências

- BRASIL. Lei nº 13.709, de 14 de agosto de 2018. Lei Geral de Proteção de Dados Pessoais (LGPD).
- FÓRUM BRASILEIRO DE SEGURANÇA PÚBLICA. *Anuário Brasileiro de Segurança Pública 2026*.
- FORPROEX. *Política Nacional de Extensão Universitária*. 2012.
- FREIRE, P. *Extensão ou comunicação?* 1983.
- FUNDAÇÃO SEADE. 2026.
- JURAFSKY, D.; MARTIN, J. H. *Speech and language processing*. 2025.
