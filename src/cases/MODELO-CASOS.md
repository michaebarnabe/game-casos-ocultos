# MODELO PARA CRIAÇÃO DE CASOS - CASO OCULTO

Este arquivo serve como modelo para criar novos casos JSON para o jogo Case Oculto.
Use este modelo para que a IA gere casos no formato correto.

---

## ESTRUTURA DO ARQUIVO JSON

```json
{
  "id": "caso-000",
  "titulo": "TÍTULO DO CASO",
  "categoria": "assassinato | sequestro | robo | misterio | engano",
  "nivel": "facil | medio | dificil | extremo",
  "resumo": "RESUMO DA HISTÓRIA DO CRIME (2-3 PARÁGRAFOS)",
  
  "crime": "nome do crime em português",
  "culpado": "NOME COMPLETO DO CULPADO",
  "culpadoId": "ID DO SUSPEITO CULPADO (ex: sus-001)",
  "profissaoCulpado": "PROFISSÃO DO CULPADO",
  "local": "NOME DO LOCAL ONDE O CRIME OCORREU",
  "objeto": "OBJETO USADO NO CRIME",
  "motivo": "MOTIVO DO CRIME (POR QUE O CULPADO FEZ ISSO)",
  
  "suspeitos": [
    { "id": "sus-001", "nome": "NOME COMPLETO", "profissao": "PROFISSÃO" },
    { "id": "sus-002", "nome": "NOME COMPLETO", "profissao": "PROFISSÃO" },
    { "id": "sus-003", "nome": "NOME COMPLETO", "profissao": "PROFISSÃO" },
    { "id": "sus-004", "nome": "NOME COMPLETO", "profissao": "PROFISSÃO" },
    { "id": "sus-005", "nome": "NOME COMPLETO", "profissao": "PROFISSÃO" },
    { "id": "sus-006", "nome": "NOME COMPLETO", "profissao": "PROFISSÃO" }
  ],
  
  "locais": [
    "Local 1",
    "Local 2",
    "Local 3",
    "Local 4",
    "Local 5",
    "Local 6"
  ],
  
  "objetos": [
    "Objeto 1",
    "Objeto 2",
    "Objeto 3",
    "Objeto 4",
    "Objeto 5",
    "Objeto 6"
  ],
  
  "pistas": [
    {
      "id": "pista-1",
      "texto": "TEXTO DA PISTA 1 (uma frase curta mas informativa)",
      "rodada": 1
    },
    {
      "id": "pista-2",
      "texto": "TEXTO DA PISTA 2",
      "rodada": 2
    },
    {
      "id": "pista-3",
      "texto": "TEXTO DA PISTA 3",
      "rodada": 3
    },
    {
      "id": "pista-4",
      "texto": "TEXTO DA PISTA 4",
      "rodada": 4
    },
    {
      "id": "pista-5",
      "texto": "TEXTO DA PISTA 5",
      "rodada": 5
    },
    {
      "id": "pista-6",
      "texto": "TEXTO DA PISTA 6",
      "rodada": 6
    },
    {
      "id": "pista-7",
      "texto": "TEXTO DA PISTA 7",
      "rodada": 7
    },
    {
      "id": "pista-8",
      "texto": "TEXTO DA PISTA 8",
      "rodada": 8
    }
  ],
  
  "eventos": [
    {
      "id": "evento-1",
      "tipo": "testemunha_mentiu | documento_apareceu | revelacao_chocante",
      "texto": "DESCRIÇÃO BASE DO EVENTO (o nome do suspeito será inserido automaticamente)",
      "rodada": 4
    },
    {
      "id": "evento-2",
      "tipo": "testemunha_mentiu | documento_apareceu | revelacao_chocante",
      "texto": "DESCRIÇÃO BASE DO EVENTO",
      "rodada": 6
    },
    {
      "id": "evento-3",
      "tipo": "testemunha_mentiu | documento_apareceu | revelacao_chocante",
      "texto": "DESCRIÇÃO BASE DO EVENTO",
      "rodada": 8
    }
  ],
  
  "rodadasMax": 8,
  "accusationsMax": 3
}
```

---

## DETALHAMENTO DE CADA CAMPO

### 1. IDENTIFICAÇÃO
- **id**: Código único do caso (ex: caso-001, caso-002...)
- **titulo**: Nome chamativo do caso (ex: "O Homicídio da Mansão da Serra")
- **categoria**: Tipo de crime principal
  - `assassinato` - Morte de uma pessoa
  - `sequestro` - Pessoa raptada
  - `roubo` - Furto de item valioso
  - `misterio` - Caso enigmático sem crime claro
  - `engano` - Fraude, golpe, traição

### 2. DIFICULDADE
- **nivel**: Dificuldade do caso
  - `facil`: 8 rodadas, 3 acusações permitidas
  - `medio`: 8 rodadas, 3 acusações permitidas  
  - `dificil`: 7 rodadas, 2 acusações permitidas
  - `extremo`: 6 rodadas, 1 acusação permitida

### 3. HISTÓRIA
- **resumo**: Texto narrativo (100-200 palavras) apresentando o caso, os personagens principais e o mistério. Deve criar suspense e interesse.

### 4. SOLUÇÃO (SECRETO - apenas para o Mestre)
- **crime**: Tipo de crime
- **culpado**: Quem cometeu o crime (deve ser um dos suspeitos)
- **profissaoCulpado**: Profissão do culpable
- **local**: Onde o crime ocorreu (deve ser um dos locais)
- **objeto**: Objeto relacionado ao crime (deve ser um dos objetos)
- **motivo**: Por que o culpado fez isso

### 5. MATERIAIS DO JOGO
- **suspeitos**: Lista de 5-6 pessoas (incluindo o culpado). Cada uma com nome e profissão.
- **locais**: 6 locais diferentes onde o crime poderia ter ocorrido
- **objetos**: 6 objetos que poderiam estar relacionados ao crime

### 6. PISTAS
- **pistas**: Array de 8 pistas, uma para cada rodada
- Cada pista deve:
  - Ser uma frase completa e coerente
  - Apontar indiretamente para a solução
  - Ter variação - algumas apontando para o culpado, outras desviando
  - Não ser muito óbvia

### 7. EVENTOS
- **eventos**: 3 eventos especiais que acontecem em rodadas específicas
- **tipos de evento**:
  - `testemunha_mentiu` - Uma testemunha é revelada como mentirosa (o nome do suspeito é inserido automaticamente)
  - `documento_apareceu` - Um documento importante aparece
  - `revelacao_chocante` - Uma revelação que muda o caso
- **Importante**: O texto do evento deve ser uma descrição base. Para `testemunha_mentiu`, o sistema substitui automaticamente pelo nome de um suspeito já interrogado (ou aleatório se ninguém foi interrogado).

---

## EXEMPLO COMPLETO

```json
{
  "id": "caso-001",
  "titulo": "O Homicídio da Mansão da Serra",
  "categoria": "assassinato",
  "nivel": "medio",
  "resumo": "Na noite de tempestade, o magnate Eduardo Santos foi encontrado morto em seu escritório na Mansão da Serra. A polícia foi chamada imediatamente, mas as circunstâncias são obscuras. Seis pessoas estavam presentes na mansão aquela noite, cada uma com seus próprios segredos. O médico pessoal, a esposa, o empregado, a advogada, o amigo íntimo e a ex-namorada - todos tinham motivos para querer Eduardo morto. Quem será o assassino?",
  
  "crime": "assassinato",
  "culpado": "Dr. Ricardo Torres",
  "culpadoId": "sus-001",
  "profissaoCulpado": "Médico pessoal",
  "local": "Mansão da Serra",
  "objeto": "Xingling de prata",
  "motivo": "O suspeito descobriu que a vítima estava planejando revelar sua fraude médica e destruir sua carreira.",
  
  "suspeitos": [
    { "id": "sus-001", "nome": "Dr. Ricardo Torres", "profissao": "Médico pessoal da vítima" },
    { "id": "sus-002", "nome": "Sra. Clara Oliveira", "profissao": "Esposa da vítima" },
    { "id": "sus-003", "nome": "Sr. Bruno Silva", "profissao": "Empregado pessoal" },
    { "id": "sus-004", "nome": "Dra. Fernanda Alves", "profissao": "Advogada" },
    { "id": "sus-005", "nome": "Comandante Pedro Santos", "profissao": "Amigo íntimo" },
    { "id": "sus-006", "nome": "Sra. Marina Costa", "profissao": "Ex-namorada" }
  ],
  ],
  
  "locais": [
    "Mansão da Serra",
    "Clube Privado",
    "Hotel Luxo",
    "Teatro Antigo",
    "Museu Regional",
    "Restaurante Francês"
  ],
  
  "objetos": [
    "Xingling de prata",
    "Veneno",
    "Revólver",
    "Corda",
    "Tesoura",
    "Martelo"
  ],
  
  "pistas": [
    {
      "id": "pista-1",
      "texto": "O mordomo viu o Dr. Torres entrar no escritório às 22h30, poucos minutos antes da hora estimada da morte.",
      "rodada": 1
    },
    {
      "id": "pista-2",
      "texto": "A equipe de limpeza encontrou uma seringa quebrada perto da janela do escritório.",
      "rodada": 2
    },
    {
      "id": "pista-3",
      "texto": "O teste de toxologia revelou vestígios de um medicamento raro que o Dr. Torres prescrevia.",
      "rodada": 3
    },
    {
      "id": "pista-4",
      "texto": "Um artigo de revista sobre 'Fraude Médica' foi encontrado na mesa do Dr. Torres.",
      "rodada": 4
    },
    {
      "id": "pista-5",
      "texto": "A srta. Clara tinha um álibi duvidoso - estava no quarto sozinha durante o período do crime.",
      "rodada": 5
    },
    {
      "id": "pista-6",
      "texto": "O Dr. Torres foi visto queimando documentos no jardim naquela manhã.",
      "rodada": 6
    },
    {
      "id": "pista-7",
      "texto": "A câmera de segurança do corredor foi desativada exatamente às 22h25.",
      "rodada": 7
    },
    {
      "id": "pista-8",
      "texto": "O testamento da vítima foi modificado três dias antes da morte, removendo o Dr. Torres da herança.",
      "rodada": 8
    }
  ],
  
  "eventos": [
    {
      "id": "evento-1",
      "tipo": "testemunha_mentiu",
      "texto": "Uma testemunha estava mentindo sobre o que viu!",
      "rodada": 4
    },
    {
      "id": "evento-2",
      "tipo": "documento_apareceu",
      "texto": "Um documento comprometedor apareceu!",
      "rodada": 5
    },
    {
      "id": "evento-3",
      "tipo": "revelacao_chocante",
      "texto": "Uma revelação chocante mudou completamente a investigação!",
      "rodada": 7
    }
  ],
  
  "rodadasMax": 8,
  "accusationsMax": 3
}
```

---

## DICAS PARA CRIAÇÃO

1. **Misture pistas verdadeiras com falsas** - Nem todas as pistas devem apontar para o culpado
2. **Crie complexidade** - Suspeitos devem ter segredos, mas não serem todos culpáveis
3. **Pistas graduais** - As primeiras pistas são mais gerais, as últimas mais específicas
4. **Eventos estratégicos** - Coloque eventos em rodadas intermediárias para manter o interesse
5. **História coerente** - O motivo do crime deve fazer sentido com a personalidade do culpado

---

## CATEGORIAS DISPONÍVEIS

- **assassinato** - Crimes de morte
- **sequestro** - Rapto de pessoa
- **roubo** - Furto de objetos valiosos
- **misterio** - Casos enigmáticos
- **engano** - Fraudes e traições