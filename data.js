/**
 * Lista oficial extraída do PDF:
 * "Controle de vendas de pontos de rifa - Confraternização em Tutóia - Pastoral da Juventude"
 *
 * Cada grupo representa uma linha das tabelas (Vendedor, Cartela, Pontos, Comprador)
 * e é expandido automaticamente em bilhetes individuais (1 bilhete por ponto).
 */

window.RAFFLE_META = {
  titulo: "Rifa Pastoral da Juventude",
  subtitulo: "Confraternização em Tutóia",
  vendedores: [
    "Francilene",
    "Arthur Luís",
    "Thawan",
    "Dayriel",
    "Esmeralda",
    "José Roberto",
    "Maria Luiza",
    "Grupo de Base Vila das Almas",
    "José Filho",
    "Victor Emanuel",
    "Camila",
    "Joaquim"
  ]
};

window.PDF_WARNINGS = [
  {
    id: "w-7b",
    cartela: "7º B",
    vendedor: "Arthur Luís",
    titulo: "Pontos repetidos na Cartela 7º B (pág. 3)",
    descricao:
      "Os pontos 15, 16, 17, 21 e 23 aparecem atribuídos a mais de um comprador (Tia Norma, Dra. Camille, Lucas Mata Roma, Lucas Milagres e Maísa). Todos foram preservados; revise ou edite na aba Participantes se necessário."
  },
  {
    id: "w-2c",
    cartela: "2C",
    vendedor: "Esmeralda",
    titulo: "9 pontos para 10 separações na Cartela 2C (pág. 4)",
    descricao:
      "O PDF lista 9 pontos (01, 02, 04, 05, 06, 07, 08, 09, 10) e 'Maria; Clara' no final. Os dois últimos foram unidos como 'Maria Clara' no ponto 10 (edite se faltar um número como o 03)."
  },
  {
    id: "w-14c-15b",
    cartela: "14C / 15B",
    vendedor: "Dayriel",
    titulo: "Grafia de pontos 007 e 8v (pág. 4)",
    descricao:
      "Na cartela 14C, '007' foi normalizado para '07' (Dayriel). Na cartela 15B, '8v' foi normalizado para '08' (Josivania)."
  },
  {
    id: "w-5b",
    cartela: "5B",
    vendedor: "José Roberto",
    titulo: "Ponto 08 duplicado na Cartela 5B (pág. 5)",
    descricao:
      "O ponto 08 consta para 'Bruno' e também para 'Atechit (nome incerto)'."
  },
  {
    id: "w-28b",
    cartela: "28B",
    vendedor: "Grupo de Base Vila das Almas",
    titulo: "Ponto 11 duplicado na Cartela 28B (pág. 8)",
    descricao:
      "O ponto 11 consta para 'Marlem (Caveirinha)' e também para 'Alexandre'."
  }
];

const RAW_PDF_ROWS = [
  // Página 1 - Francilene - Cartela 1A
  { v: "Francilene", c: "1A", p: ["01", "06"], n: "Jana Matias" },
  { v: "Francilene", c: "1A", p: ["02"], n: "Professora Roseli" },
  { v: "Francilene", c: "1A", p: ["03", "27"], n: "Professora Laís" },
  { v: "Francilene", c: "1A", p: ["04", "05", "08", "09", "10", "11"], n: "Francidalva da Silva Sousa" },
  { v: "Francilene", c: "1A", p: ["07"], n: "Evelyn da catequese" },
  { v: "Francilene", c: "1A", p: ["12", "14", "15", "19", "20", "25"], n: "Maria Dalva Gomes da Silva" },
  { v: "Francilene", c: "1A", p: ["13", "29"], n: "Ismaele, dos Criulis" },
  { v: "Francilene", c: "1A", p: ["16"], n: "Professor João Pedro" },
  { v: "Francilene", c: "1A", p: ["17"], n: "Cristina, irmã do Tiago" },
  { v: "Francilene", c: "1A", p: ["18", "26"], n: "Lindomar de Sousa" },
  { v: "Francilene", c: "1A", p: ["21", "24", "28"], n: "Tia Conceição da acolhida" },
  { v: "Francilene", c: "1A", p: ["22"], n: "Layna da catequese" },
  { v: "Francilene", c: "1A", p: ["23"], n: "Vânia da comunidade" },
  { v: "Francilene", c: "1A", p: ["30"], n: "Dona Leane, mãe do Leandro" },

  // Página 2 - Francilene - Cartela 1B
  { v: "Francilene", c: "1B", p: ["01"], n: "Seu Francisco da comunidade" },
  { v: "Francilene", c: "1B", p: ["02", "07", "17", "19", "27"], n: "Josimar da Silva Sousa" },
  { v: "Francilene", c: "1B", p: ["03", "09", "21"], n: "Dona Alessandra da comunidade" },
  { v: "Francilene", c: "1B", p: ["04", "20"], n: "Madrinha Apolinária" },
  { v: "Francilene", c: "1B", p: ["05", "24"], n: "Ricardo da comunidade" },
  { v: "Francilene", c: "1B", p: ["06", "08", "10", "25"], n: "Luciene da Silva Sousa" },
  { v: "Francilene", c: "1B", p: ["11"], n: "Ernandes Carvalho" },
  { v: "Francilene", c: "1B", p: ["12", "15"], n: "Gildemar da Silva Sousa" },
  { v: "Francilene", c: "1B", p: ["13"], n: "Lindomar de Sousa" },
  { v: "Francilene", c: "1B", p: ["14", "16", "18"], n: "Rosymeire da Silva Sousa" },
  { v: "Francilene", c: "1B", p: ["22"], n: "Willdemar da Silva Sousa" },
  { v: "Francilene", c: "1B", p: ["23"], n: "Camila do Nascimento" },
  { v: "Francilene", c: "1B", p: ["26"], n: "Dona Fátima da comunidade" },
  { v: "Francilene", c: "1B", p: ["28"], n: "Iraildes Fernandes, Polly" },
  { v: "Francilene", c: "1B", p: ["29"], n: "Francisco Almeida, colega de classe" },
  { v: "Francilene", c: "1B", p: ["30"], n: "Francilma Carvalho" },

  // Página 2 - Francilene - Cartela 1C
  { v: "Francilene", c: "1C", p: ["01", "20"], n: "Lurdyneia da Lagoinha" },
  { v: "Francilene", c: "1C", p: ["02"], n: "Professora Rosilene" },
  { v: "Francilene", c: "1C", p: ["03", "10", "18"], n: "Wemer Carvalho" },
  { v: "Francilene", c: "1C", p: ["04"], n: "Mirelly Aragão, vice-líder" },
  { v: "Francilene", c: "1C", p: ["05", "12", "15", "21"], n: "Prima Mérika" },
  { v: "Francilene", c: "1C", p: ["06", "23"], n: "Clarice da catequese" },
  { v: "Francilene", c: "1C", p: ["07"], n: "Felipe da comunidade" },
  { v: "Francilene", c: "1C", p: ["08"], n: "Genir, colega de classe" },
  { v: "Francilene", c: "1C", p: ["09", "19"], n: "Rafael da Vila das Almas" },
  { v: "Francilene", c: "1C", p: ["11", "13", "14", "24"], n: "Dona Iracy, vereadora" },
  { v: "Francilene", c: "1C", p: ["16", "17"], n: "Tia Germana da acolhida" },
  { v: "Francilene", c: "1C", p: ["22"], n: "Robson da Silvana" },
  { v: "Francilene", c: "1C", p: ["25", "26", "27", "28", "29"], n: "Rosimar da Silva Souza" },
  { v: "Francilene", c: "1C", p: ["30"], n: "Dona Mazé" },

  // Página 3 - Arthur Luís - Cartela 9º A
  { v: "Arthur Luís", c: "9º A", p: ["01"], n: "Katia Serrão" },
  { v: "Arthur Luís", c: "9º A", p: ["07"], n: "Maria Gomes" },
  { v: "Arthur Luís", c: "9º A", p: ["09"], n: "Olivia" },
  { v: "Arthur Luís", c: "9º A", p: ["13"], n: "Laysa" },
  { v: "Arthur Luís", c: "9º A", p: ["15"], n: "Irmã Joelma" },
  { v: "Arthur Luís", c: "9º A", p: ["17"], n: "Kelvin" },
  { v: "Arthur Luís", c: "9º A", p: ["21"], n: "Etheyene" },
  { v: "Arthur Luís", c: "9º A", p: ["27"], n: "Pe. Isaque" },
  { v: "Arthur Luís", c: "9º A", p: ["28"], n: "Irmã Angela" },
  { v: "Arthur Luís", c: "9º A", p: ["29"], n: "Luis Ministro" },

  // Página 3 - Arthur Luís - Cartela 7º B
  { v: "Arthur Luís", c: "7º B", p: ["02"], n: "Poliana Castro" },
  { v: "Arthur Luís", c: "7º B", p: ["07", "15", "17", "21", "23", "27", "29"], n: "Tia Norma", obs: "Pontos 15,17,21,23 também aparecem em outros nomes na 7º B" },
  { v: "Arthur Luís", c: "7º B", p: ["08"], n: "Luis Roberto" },
  { v: "Arthur Luís", c: "7º B", p: ["10"], n: "Januária" },
  { v: "Arthur Luís", c: "7º B", p: ["11", "13", "14", "16", "21"], n: "Dra. Camille", obs: "Pontos 16 e 21 repetidos na 7º B" },
  { v: "Arthur Luís", c: "7º B", p: ["15", "16"], n: "Lucas Mata Roma", obs: "Pontos 15 e 16 repetidos na 7º B" },
  { v: "Arthur Luís", c: "7º B", p: ["17"], n: "Lucas Milagres", obs: "Ponto 17 repetido na 7º B" },
  { v: "Arthur Luís", c: "7º B", p: ["18"], n: "Dra. Saynara" },
  { v: "Arthur Luís", c: "7º B", p: ["19"], n: "Amanda" },
  { v: "Arthur Luís", c: "7º B", p: ["23", "24"], n: "Maísa", obs: "Ponto 23 repetido na 7º B" },
  { v: "Arthur Luís", c: "7º B", p: ["26"], n: "Rebeca" },

  // Página 4 - Thawan - Cartela 4A
  { v: "Thawan", c: "4A", p: ["02", "23"], n: "Francimaria" },
  { v: "Thawan", c: "4A", p: ["11", "25"], n: "Thainara Karen Reis de Oliveira" },
  { v: "Thawan", c: "4A", p: ["13"], n: "Carlos Gomes de Oliveira" },
  { v: "Thawan", c: "4A", p: ["22"], n: "Franciane Conceição Reis" },
  { v: "Thawan", c: "4A", p: ["24", "28"], n: "Teresinha Reis" },
  { v: "Thawan", c: "4A", p: ["30"], n: "Eliano Aragão" },

  // Página 4 - Dayriel - Cartelas 14B, 14C, 15A, 15B
  { v: "Dayriel", c: "14B", p: ["02", "24", "25", "26", "28", "29", "30"], n: "Dayriel" },
  { v: "Dayriel", c: "14B", p: ["04"], n: "Fernanda" },
  { v: "Dayriel", c: "14B", p: ["08", "27"], n: "Deuselena" },
  { v: "Dayriel", c: "14C", p: ["03", "23"], n: "Elessandra" },
  { v: "Dayriel", c: "14C", p: ["06", "07", "19", "22", "24"], n: "Dayriel", obs: "Ponto 07 constava como 007 no PDF" },
  { v: "Dayriel", c: "14C", p: ["20"], n: "Ana Paula" },
  { v: "Dayriel", c: "15A", p: ["01", "02", "03", "04", "05", "08", "09", "10", "11", "12", "13", "15", "16"], n: "Dayriel" },
  { v: "Dayriel", c: "15A", p: ["14"], n: "Vitória" },
  { v: "Dayriel", c: "15A", p: ["17"], n: "Bruna" },
  { v: "Dayriel", c: "15B", p: ["08"], n: "Josivania", obs: "Constava como 8v no PDF" },
  { v: "Dayriel", c: "15B", p: ["20", "21", "22", "23", "24"], n: "Dayriel" },
  { v: "Dayriel", c: "15B", p: ["30"], n: "Elessandra" },

  // Página 4 - Esmeralda - Cartela 2C
  { v: "Esmeralda", c: "2C", p: ["01"], n: "Esmeralda" },
  { v: "Esmeralda", c: "2C", p: ["02"], n: "Maria do Socorro" },
  { v: "Esmeralda", c: "2C", p: ["04"], n: "Maria da Conceição" },
  { v: "Esmeralda", c: "2C", p: ["05"], n: "Manoel" },
  { v: "Esmeralda", c: "2C", p: ["06"], n: "Maria da Conceição" },
  { v: "Esmeralda", c: "2C", p: ["07"], n: "Matheus" },
  { v: "Esmeralda", c: "2C", p: ["08"], n: "Terezinha" },
  { v: "Esmeralda", c: "2C", p: ["09"], n: "Maria do Socorro" },
  { v: "Esmeralda", c: "2C", p: ["10"], n: "Maria Clara", obs: "No PDF constava 'Maria; Clara' para 9 pontos listados" },

  // Página 5 - José Roberto - Cartela 5B
  { v: "José Roberto", c: "5B", p: ["01"], n: "Tio Anci" },
  { v: "José Roberto", c: "5B", p: ["02"], n: "Eurinaldo" },
  { v: "José Roberto", c: "5B", p: ["03", "25"], n: "Tia Cléo" },
  { v: "José Roberto", c: "5B", p: ["04"], n: "Luanny" },
  { v: "José Roberto", c: "5B", p: ["05"], n: "Felipe" },
  { v: "José Roberto", c: "5B", p: ["07"], n: "Ana Cristina" },
  { v: "José Roberto", c: "5B", p: ["08", "26"], n: "Bruno", obs: "Ponto 08 duplicado na 5B" },
  { v: "José Roberto", c: "5B", p: ["08"], n: "Atechit (nome incerto)", obs: "Ponto 08 duplicado na 5B" },
  { v: "José Roberto", c: "5B", p: ["09", "18", "20"], n: "Marielly" },
  { v: "José Roberto", c: "5B", p: ["10"], n: "Welhyda" },
  { v: "José Roberto", c: "5B", p: ["11"], n: "Santy" },
  { v: "José Roberto", c: "5B", p: ["12"], n: "Tio Manel" },
  { v: "José Roberto", c: "5B", p: ["13"], n: "Rosi" },
  { v: "José Roberto", c: "5B", p: ["14"], n: "Alex" },
  { v: "José Roberto", c: "5B", p: ["15"], n: "Ana Clara" },
  { v: "José Roberto", c: "5B", p: ["16"], n: "Yara" },
  { v: "José Roberto", c: "5B", p: ["17"], n: "Eliakin" },
  { v: "José Roberto", c: "5B", p: ["19"], n: "Jonas" },
  { v: "José Roberto", c: "5B", p: ["21"], n: "Murilo" },
  { v: "José Roberto", c: "5B", p: ["22"], n: "Tamely" },
  { v: "José Roberto", c: "5B", p: ["23"], n: "Miqueias" },
  { v: "José Roberto", c: "5B", p: ["24"], n: "Dona Divina" },
  { v: "José Roberto", c: "5B", p: ["27"], n: "Maiza" },
  { v: "José Roberto", c: "5B", p: ["28"], n: "Vinícius" },
  { v: "José Roberto", c: "5B", p: ["29"], n: "Marcos" },
  { v: "José Roberto", c: "5B", p: ["30"], n: "Wagner" },

  // Página 6 - Maria Luiza - Cartela 5A
  { v: "Maria Luiza", c: "5A", p: ["01"], n: "João Pedro Barbosa Martins" },
  { v: "Maria Luiza", c: "5A", p: ["02"], n: "José Barbosa" },
  { v: "Maria Luiza", c: "5A", p: ["03", "04", "05"], n: "Maria da Conceição Lima Barbosa" },
  { v: "Maria Luiza", c: "5A", p: ["06", "07"], n: "João Pedro Martins" },
  { v: "Maria Luiza", c: "5A", p: ["09", "14", "19"], n: "Tia Moça" },
  { v: "Maria Luiza", c: "5A", p: ["10", "15"], n: "Tia Rosa" },
  { v: "Maria Luiza", c: "5A", p: ["12", "25"], n: "Raifran Aragão" },
  { v: "Maria Luiza", c: "5A", p: ["13"], n: "Dona Divina" },
  { v: "Maria Luiza", c: "5A", p: ["17"], n: "Maria dos Aflitos" },
  { v: "Maria Luiza", c: "5A", p: ["18"], n: "Maria da Conceição" },
  { v: "Maria Luiza", c: "5A", p: ["20"], n: "Neia Jadão" },
  { v: "Maria Luiza", c: "5A", p: ["24"], n: "Wagner" },
  { v: "Maria Luiza", c: "5A", p: ["27"], n: "Erika Maria" },
  { v: "Maria Luiza", c: "5A", p: ["28"], n: "Tia Neuraci" },
  { v: "Maria Luiza", c: "5A", p: ["29"], n: "Tia Cléo" },
  { v: "Maria Luiza", c: "5A", p: ["30"], n: "Tio Manel" },

  // Página 7 - Grupo de Base Vila das Almas - Cartelas 24C a 27C
  { v: "Grupo de Base Vila das Almas", c: "24C", p: ["23"], n: "Samuel" },
  { v: "Grupo de Base Vila das Almas", c: "25A", p: ["02"], n: "Dona Rosa" },
  { v: "Grupo de Base Vila das Almas", c: "25A", p: ["05"], n: "Wesley" },
  { v: "Grupo de Base Vila das Almas", c: "25A", p: ["06"], n: "Janeisca Maria" },
  { v: "Grupo de Base Vila das Almas", c: "25A", p: ["17"], n: "Vitória Martins" },
  { v: "Grupo de Base Vila das Almas", c: "25B", p: ["07"], n: "Daniel (professor)" },
  { v: "Grupo de Base Vila das Almas", c: "25B", p: ["20"], n: "Maria Betânia (mãe da Larissa)" },
  { v: "Grupo de Base Vila das Almas", c: "25C", p: ["04"], n: "Milênio Ravi (São José)" },
  { v: "Grupo de Base Vila das Almas", c: "25C", p: ["21"], n: "Iraneimana (São José)" },
  { v: "Grupo de Base Vila das Almas", c: "26A", p: ["02"], n: "Beatriz (Barra)" },
  { v: "Grupo de Base Vila das Almas", c: "26A", p: ["13"], n: "Izaque (Barra)" },
  { v: "Grupo de Base Vila das Almas", c: "26A", p: ["15"], n: "José Miguel (Barra)" },
  { v: "Grupo de Base Vila das Almas", c: "26A", p: ["23"], n: "Ismildo (Barra)" },
  { v: "Grupo de Base Vila das Almas", c: "26B", p: ["15"], n: "Zuleide" },
  { v: "Grupo de Base Vila das Almas", c: "26C", p: ["12"], n: "Elenice (Bacalha)" },
  { v: "Grupo de Base Vila das Almas", c: "26C", p: ["13"], n: "Irani (Barra)" },
  { v: "Grupo de Base Vila das Almas", c: "27A", p: ["10"], n: "Wesley" },
  { v: "Grupo de Base Vila das Almas", c: "27A", p: ["13"], n: "Seu Grosso" },
  { v: "Grupo de Base Vila das Almas", c: "27C", p: ["10"], n: "Sofia" },
  { v: "Grupo de Base Vila das Almas", c: "27C", p: ["14"], n: "Fátima (Faveira)" },
  { v: "Grupo de Base Vila das Almas", c: "27C", p: ["22"], n: "Eulina" },

  // Página 8 - Grupo de Base Vila das Almas - Cartelas 28A e 28B
  { v: "Grupo de Base Vila das Almas", c: "28A", p: ["14"], n: "Rafael (Barra)" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["02", "12"], n: "Silelene" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["06"], n: "Hamilton" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["07"], n: "João Rocha" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["09", "23"], n: "Cleiton" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["10", "30"], n: "Carlim" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["11"], n: "Marlem (Caveirinha)", obs: "Ponto 11 duplicado na 28B" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["11", "16"], n: "Alexandre", obs: "Ponto 11 duplicado na 28B" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["13"], n: "Hélis" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["14"], n: "Cigana" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["15"], n: "Jardel (Bola da Morte)" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["18"], n: "Natália" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["19", "28"], n: "Chaga P. B." },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["22"], n: "João G. A." },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["24"], n: "Maísa (Caveirinha)" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["26"], n: "Roseli" },
  { v: "Grupo de Base Vila das Almas", c: "28B", p: ["27"], n: "Celilene" },

  // Página 9 - Grupo de Base Vila das Almas - Cartelas 29A a 34B
  { v: "Grupo de Base Vila das Almas", c: "29A", p: ["15"], n: "Gabriele (Faveira)" },
  { v: "Grupo de Base Vila das Almas", c: "29B", p: ["04", "16"], n: "Itamara (Barra)" },
  { v: "Grupo de Base Vila das Almas", c: "29C", p: ["15"], n: "Stephanie (Santa Cruz)" },
  { v: "Grupo de Base Vila das Almas", c: "30B", p: ["02"], n: "Rosilene" },
  { v: "Grupo de Base Vila das Almas", c: "30B", p: ["15"], n: "Zuleide" },
  { v: "Grupo de Base Vila das Almas", c: "30B", p: ["21"], n: "Analice" },
  { v: "Grupo de Base Vila das Almas", c: "31C", p: ["10"], n: "Alison Costa" },
  { v: "Grupo de Base Vila das Almas", c: "31C", p: ["14"], n: "Ana Teresa (Tetê)" },
  { v: "Grupo de Base Vila das Almas", c: "31C", p: ["24"], n: "Dona Chaga" },
  { v: "Grupo de Base Vila das Almas", c: "31C", p: ["30"], n: "Ray" },
  { v: "Grupo de Base Vila das Almas", c: "32A", p: ["10"], n: "Brunda (Bacabal)" },
  { v: "Grupo de Base Vila das Almas", c: "34B", p: ["13"], n: "João Lucas (Faveira)" },
  { v: "Grupo de Base Vila das Almas", c: "34B", p: ["16"], n: "Pequena do Majo" },

  // Página 10 - José Filho - Cartelas 3A, 3B e 3C
  { v: "José Filho", c: "3A", p: ["09"], n: "Fátima Tia" },
  { v: "José Filho", c: "3A", p: ["11"], n: "Gerlendia Tia" },
  { v: "José Filho", c: "3A", p: ["15"], n: "Joselanny" },
  { v: "José Filho", c: "3A", p: ["27"], n: "Fábio Tio" },
  { v: "José Filho", c: "3B", p: ["03"], n: "Vitória Prima" },
  { v: "José Filho", c: "3B", p: ["27"], n: "Joselanny" },
  { v: "José Filho", c: "3C", p: ["24"], n: "Gabrielly prima" },

  // Página 11 - Victor Emanuel - Cartela 6C
  { v: "Victor Emanuel", c: "6C", p: ["01"], n: "Livia Stefane" },
  { v: "Victor Emanuel", c: "6C", p: ["02"], n: "Renato" },
  { v: "Victor Emanuel", c: "6C", p: ["03"], n: "Francisco" },
  { v: "Victor Emanuel", c: "6C", p: ["04"], n: "Walison" },
  { v: "Victor Emanuel", c: "6C", p: ["05"], n: "Valdeir" },
  { v: "Victor Emanuel", c: "6C", p: ["06"], n: "Ricardo" },
  { v: "Victor Emanuel", c: "6C", p: ["07", "13", "15", "26"], n: "João Carlos" },
  { v: "Victor Emanuel", c: "6C", p: ["08"], n: "Jackson" },
  { v: "Victor Emanuel", c: "6C", p: ["11"], n: "Jair Rocha" },
  { v: "Victor Emanuel", c: "6C", p: ["12", "20"], n: "Dielson" },
  { v: "Victor Emanuel", c: "6C", p: ["14", "16", "18"], n: "Davi Moura" },
  { v: "Victor Emanuel", c: "6C", p: ["17"], n: "Maria Eduarda (Brejo)" },
  { v: "Victor Emanuel", c: "6C", p: ["19"], n: "Leticia (Prima)" },
  { v: "Victor Emanuel", c: "6C", p: ["21"], n: "Manhuan (Brejo)" },
  { v: "Victor Emanuel", c: "6C", p: ["22"], n: "Julia (Palestina)" },
  { v: "Victor Emanuel", c: "6C", p: ["23"], n: "Lucas (Milagres)" },
  { v: "Victor Emanuel", c: "6C", p: ["24", "25"], n: "Lucas (Mata Roma)" },
  { v: "Victor Emanuel", c: "6C", p: ["27", "28"], n: "José (Chapadinha)" },
  { v: "Victor Emanuel", c: "6C", p: ["29"], n: "Carlos Silva (Brejo)" },
  { v: "Victor Emanuel", c: "6C", p: ["30"], n: "João Paulo (Brejo)" },

  // Página 12 - Victor Emanuel - Cartela 7C & Camila - Cartela 6D
  { v: "Victor Emanuel", c: "7C", p: ["03"], n: "Diego" },
  { v: "Victor Emanuel", c: "7C", p: ["04", "05"], n: "Fael Mendes (Tutóia)" },
  { v: "Victor Emanuel", c: "7C", p: ["07", "29"], n: "Felipe" },
  { v: "Victor Emanuel", c: "7C", p: ["22", "23"], n: "Denilson" },
  { v: "Victor Emanuel", c: "7C", p: ["24"], n: "Francisco" },
  { v: "Victor Emanuel", c: "7C", p: ["25", "26"], n: "Flavio" },
  { v: "Victor Emanuel", c: "7C", p: ["30"], n: "Cristina" },

  { v: "Camila", c: "6D", p: ["06"], n: "João Vitor" },
  { v: "Camila", c: "6D", p: ["07", "22", "30"], n: "Marcos" },
  { v: "Camila", c: "6D", p: ["14", "28"], n: "Pedro" },
  { v: "Camila", c: "6D", p: ["15"], n: "Tharles" },
  { v: "Camila", c: "6D", p: ["17"], n: "Erica" },
  { v: "Camila", c: "6D", p: ["18"], n: "Beatriz" },
  { v: "Camila", c: "6D", p: ["24"], n: "Mãe da Duda" },

  // Adicional - Joaquim - Cartelas 15C e 16A
  { v: "Joaquim", c: "15C", p: ["02"], n: "Max" },
  { v: "Joaquim", c: "15C", p: ["03"], n: "Raylane" },
  { v: "Joaquim", c: "15C", p: ["05"], n: "Junior" },
  { v: "Joaquim", c: "15C", p: ["06"], n: "Rebeca" },
  { v: "Joaquim", c: "15C", p: ["07"], n: "Enzo bict" },
  { v: "Joaquim", c: "15C", p: ["08"], n: "Valéria" },
  { v: "Joaquim", c: "15C", p: ["09"], n: "Felicidade" },
  { v: "Joaquim", c: "15C", p: ["10"], n: "Anna Priscila" },
  { v: "Joaquim", c: "15C", p: ["11", "25"], n: "Wanderson" },
  { v: "Joaquim", c: "15C", p: ["12"], n: "Angela iema" },
  { v: "Joaquim", c: "15C", p: ["13"], n: "Bruno" },
  { v: "Joaquim", c: "15C", p: ["14"], n: "Rosy" },
  { v: "Joaquim", c: "15C", p: ["15"], n: "Angelo" },
  { v: "Joaquim", c: "15C", p: ["17"], n: "Kaio" },
  { v: "Joaquim", c: "15C", p: ["18"], n: "Ana Karen" },
  { v: "Joaquim", c: "15C", p: ["19"], n: "Maiza" },
  { v: "Joaquim", c: "15C", p: ["20"], n: "Nikole" },
  { v: "Joaquim", c: "15C", p: ["21"], n: "Mayane" },
  { v: "Joaquim", c: "15C", p: ["22"], n: "Tia Erika" },
  { v: "Joaquim", c: "15C", p: ["23"], n: "Ana Clara" },
  { v: "Joaquim", c: "15C", p: ["24"], n: "Suellen" },
  { v: "Joaquim", c: "15C", p: ["27"], n: "Débora" },
  { v: "Joaquim", c: "15C", p: ["28"], n: "Angela feli" },
  { v: "Joaquim", c: "15C", p: ["29"], n: "Rosa" },
  { v: "Joaquim", c: "15C", p: ["30"], n: "Elenilson" },

  { v: "Joaquim", c: "16A", p: ["09"], n: "Videnilson" },
  { v: "Joaquim", c: "16A", p: ["14"], n: "Moisés" },
  { v: "Joaquim", c: "16A", p: ["15"], n: "Anny" },
  { v: "Joaquim", c: "16A", p: ["17"], n: "Rosa" }
];

window.buildInitialTickets = function buildInitialTickets() {
  const tickets = [];
  let seq = 1;
  for (const row of RAW_PDF_ROWS) {
    for (const ponto of row.p) {
      tickets.push({
        id: `pdf-${seq++}`,
        comprador: row.n,
        vendedor: row.v,
        cartela: row.c,
        ponto: String(ponto).padStart(2, "0"),
        obs: row.obs || "",
        origem: "pdf"
      });
    }
  }
  return tickets;
};
