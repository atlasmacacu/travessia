// ===== Conteúdo das fases da Travessia de Macacu =====
// Todos os fatos das cartas e das perguntas vêm do Atlas Macacu (2022), com a página indicada.
// Para mudar um texto, edite só o que está entre aspas.

window.PERSONAGENS = [
  { id: "lontrilha", nome: "Lontrilha", img: "img/lontrilha.png", texto: "Mascote dos roteiros turísticos de Cachoeiras de Macacu. A lontra vive nos rios perto da Mata Atlântica." },
  { id: "litosfera", nome: "Litosfera", img: "img/litosfera.png", texto: "Forma as rochas da superfície da Terra, onde pisamos. É durona, mas muito feliz de fazer parte da família." },
  { id: "hidrosfera", nome: "Hidrosfera", img: "img/hidrosfera.png", texto: "Representa as águas: chuvas, rios, lagos, mares e oceanos. Ajuda a esculpir o relevo." },
  { id: "pirosfera", nome: "Pirosfera", img: "img/pirosfera.png", texto: "Representa os vulcões e o calor do interior da Terra. Sozinha e irritada, fica agitada e entra em erupção!" },
  { id: "atmosfera", nome: "Atmosfera", img: "img/atmosfera.png", texto: "Representa os gases que envolvem a Terra. Sopra, assobia e solta gás carbônico e metano no ar." }
];

window.FASES = [
  {
    id: "lavouras", nome: "São José da Boa Morte", subtitulo: "Pelas lavouras",
    intro: "A travessia começa em São José da Boa Morte, a localidade com a maior produção agropecuária do município. Atravesse as lavouras de goiaba, aipim e banana, desviando de tratores, carroças de colheita e nuvens de agrotóxico. Cuidado com o brejão: em algumas épocas do ano, a área alaga!",
    foto: "img/f1.jpg", legenda: "Inundação em São José da Boa Morte (2022). Fonte: PMCM. Atlas Macacu, p. 82.",
    item: "goiaba",
    cartas: [
      { titulo: "Goiaba de Macacu", texto: "A produção de goiaba do município está entre as maiores do Brasil, e as de mandioca e batata-doce, entre as maiores do estado.", pagina: "35" },
      { titulo: "Rios retificados", texto: "Obras de retificação nos rios Macacu e Guapiaçu ampliaram as áreas de plantio em São José da Boa Morte, Quizanga, Ilha Vecchi e Guapiaçu.", pagina: "35" },
      { titulo: "Luta pela terra", texto: "Em 1963, lavradores de São José da Boa Morte resistiram a grileiros que queriam tomar suas terras. A localidade virou assentamento rural.", pagina: "34" }
    ],
    perguntas: [
      { enunciado: "A produção de qual fruta coloca Cachoeiras de Macacu entre os maiores produtores do Brasil?", opcoes: ["Goiaba", "Laranja", "Uva"], certa: 0, explicacao: "A produção de goiaba do município está entre as maiores do Brasil (Atlas, p. 35)." },
      { enunciado: "O que ampliou as áreas de plantio em São José da Boa Morte, Quizanga, Ilha Vecchi e Guapiaçu?", opcoes: ["As obras de retificação dos rios Macacu e Guapiaçu", "A construção da antiga ferrovia de Cantagalo", "A chegada das indústrias de bebidas e de água"], certa: 0, explicacao: "As obras de retificação dos rios Macacu e Guapiaçu ampliaram as áreas agricultáveis (Atlas, p. 35)." },
      { enunciado: "Em 1963, lavradores de São José da Boa Morte resistiram a quem queria tomar suas terras. Quem eram eles?", opcoes: ["Grileiros", "Jesuítas", "Tropeiros"], certa: 0, explicacao: "Os lavradores se defenderam contra os grileiros que queriam tomar as suas terras (Atlas, p. 34)." }
    ]
  },
  {
    id: "ferrovia", nome: "Papucaia", subtitulo: "Dos trilhos ao centro da Ribeira",
    intro: "Em Papucaia, a corrida começa na antiga estação de trem. Siga os trilhos e desvie dos vagões! Depois, enfrente o centro da Ribeira: o antigo leito do trem já não existe, casas foram construídas em cima dele e a avenida principal vive cheia de carros e bicicletas.",
    foto: "img/f2.jpg", legenda: "Estação de Papucaia desativada. Fonte: Cleiton Pieruccini, 2006. Atlas Macacu, p. 41.",
    item: "bilhete",
    cartas: [
      { titulo: "O trem do café", texto: "A ferrovia foi construída para levar o café da região de Cantagalo até o porto de mar em Niterói.", pagina: "39" },
      { titulo: "Tropas e vagões", texto: "Com a ferrovia, as tropas de burros que vinham da serra dos Órgãos passaram a baldear as mercadorias para os vagões.", pagina: "41" },
      { titulo: "Colônia Agrícola", texto: "A Colônia Agrícola de Papucaia foi criada em 1951 e ampliou a produção de alimentos no município.", pagina: "36" }
    ],
    perguntas: [
      { enunciado: "Para que foi construída a ferrovia que passava por Cachoeiras de Macacu?", opcoes: ["Para levar o café de Cantagalo até o porto de Niterói", "Para levar turistas até as praias da Região dos Lagos", "Para levar areia do rio Macacu até a capital"], certa: 0, explicacao: "A ferrovia levava o café da região de Cantagalo até o porto de Niterói (Atlas, p. 39)." },
      { enunciado: "Com a chegada da ferrovia, o que passaram a fazer as tropas de burros que vinham da serra dos Órgãos?", opcoes: ["Baldear as mercadorias para os vagões", "Levar as mercadorias até o porto do Rio", "Levar as mercadorias pelo rio Macacu"], certa: 0, explicacao: "As tropas ficavam no povoado e baldeavam as mercadorias para os vagões (Atlas, p. 41)." },
      { enunciado: "Em que ano foi criada a Colônia Agrícola de Papucaia?", opcoes: ["1951", "1860", "1732"], certa: 0, explicacao: "A Colônia Agrícola de Papucaia foi criada em 1951 (Atlas, p. 36)." }
    ]
  },
  {
    id: "japuiba", nome: "Japuíba", subtitulo: "Entre a igreja e o Casarão",
    intro: "Em Japuíba, passe pela Igreja de Sant'Anna, rodeada de palmeiras, e pelo Centro Cultural Casarão de Japuíba. Desvie das motos, dos quebra-molas e das poças pelo caminho.",
    foto: "img/f3.jpg", legenda: "Igreja de Sant'Anna de Japuíba. Fonte: paulogprata.blogspot.com, 2011. Atlas Macacu, p. 15.",
    item: "sino",
    cartas: [
      { titulo: "Igreja de Sant'Anna", texto: "Rodeada de palmeiras, a igreja data de 1732, segundo informações coletadas. Tem nave, pórtico, coro batismal e altar entalhado em madeira.", pagina: "15" },
      { titulo: "Memorial da Escravidão", texto: "O Centro Cultural Casarão de Japuíba tem um memorial à escravidão, um lugar para refletir sobre as consequências do racismo estrutural.", pagina: "33" },
      { titulo: "Antigo distrito", texto: "Japuíba foi o 2º distrito do município até 2015, quando os distritos foram unidos em um Distrito Único.", pagina: "22" }
    ],
    perguntas: [
      { enunciado: "Qual patrimônio de Japuíba é rodeado de palmeiras e data de 1732?", opcoes: ["A Igreja de Sant'Anna", "O Casarão de Japuíba", "A estação de trem"], certa: 0, explicacao: "A Igreja de Sant'Anna de Japuíba é rodeada de palmeiras e data de 1732 (Atlas, p. 15)." },
      { enunciado: "O que existe no Centro Cultural Casarão de Japuíba?", opcoes: ["Um memorial à escravidão", "Um museu do trem", "Uma fábrica de cerâmica"], certa: 0, explicacao: "O Casarão de Japuíba tem um memorial à escravidão (Atlas, p. 33)." },
      { enunciado: "Até 2015, Japuíba era:", opcoes: ["O 2º distrito do município", "Um município separado", "Uma unidade de conservação"], certa: 0, explicacao: "Japuíba foi o 2º distrito até 2015, quando os distritos foram unidos (Atlas, p. 22)." }
    ]
  },
  {
    id: "rio", nome: "Porto Taboado", subtitulo: "Descendo o rio Macacu",
    intro: "O Taboado já foi um porto! A madeira e a produção agrícola desciam o rio Macacu até as terras mais baixas. Suba no batelão e desça o rio desviando de troncos, pedras e galhos baixos.",
    foto: "img/f4.jpg", legenda: "Exemplo de batelão. Fonte: IBGE. Atlas Macacu, p. 39.",
    item: "folha", rio: true,
    cartas: [
      { titulo: "Um porto no Taboado", texto: "A área do Taboado já foi uma importante área portuária de escoamento da produção agrícola e madeireira.", pagina: "39" },
      { titulo: "O batelão", texto: "As embarcações mais comuns nesses deslocamentos pelo rio eram chamadas de batelão.", pagina: "39" },
      { titulo: "Matas ciliares", texto: "A CEDAE realizou projetos de recuperação das matas ciliares do rio Macacu no Taboado e no Morro do Céu.", pagina: "87" }
    ],
    perguntas: [
      { enunciado: "Qual era a embarcação mais comum para levar a produção pelo rio Macacu?", opcoes: ["Batelão", "Caravela", "Jangada"], certa: 0, explicacao: "As embarcações mais comuns nesses deslocamentos eram chamadas de batelão (Atlas, p. 39)." },
      { enunciado: "O Taboado já foi uma importante área:", opcoes: ["Portuária, de escoamento agrícola e madeireiro", "De mineração, de onde saía o ouro das Minas", "Industrial, com fábricas de tecidos e papel"], certa: 0, explicacao: "O Taboado já foi uma importante área portuária de escoamento da produção agrícola e madeireira (Atlas, p. 39)." },
      { enunciado: "Quem realizou projetos de recuperação das matas ciliares do rio Macacu no Taboado?", opcoes: ["A CEDAE", "O IBGE", "A Leopoldina Railway"], certa: 0, explicacao: "A CEDAE recuperou matas ciliares do rio Macacu no Taboado e no Morro do Céu (Atlas, p. 87)." }
    ]
  },
  {
    id: "industria", nome: "Indústrias e águas", subtitulo: "Da cervejaria às envasadoras de água",
    intro: "Cachoeiras de Macacu tem cerca de 100 indústrias, com destaque para as de alimentos, construção civil e bebidas. A maior delas é a cervejaria da Ambev. Espalhadas pelo território, várias envasadoras de água, como a Cascataí, em Santo Amaro, fazem do município o maior produtor de água mineral do estado. Desvie de galões de água, paletes, empilhadeiras e caminhões, e colete gotas da nossa água!",
    foto: "img/f5.jpg", legenda: "Cervejaria Ambev em Cachoeiras de Macacu. Foto: acervo do professor.",
    item: "gota",
    cartas: [
      { titulo: "Nossas indústrias", texto: "O município tem cerca de 100 indústrias (FIRJAN, 2016), com destaque para alimentos, construção civil e bebidas. A maior é uma cervejaria multinacional, a Ambev.", pagina: "94" },
      { titulo: "Água mineral", texto: "Com várias empresas envasadoras, Cachoeiras de Macacu é o maior produtor de água mineral do estado do Rio de Janeiro.", pagina: "94" },
      { titulo: "Água da serra", texto: "As indústrias de bebidas e as envasadoras aproveitam a quantidade e a qualidade das águas da serra e a proximidade da Região Metropolitana do Rio de Janeiro.", pagina: "94" }
    ],
    perguntas: [
      { enunciado: "Cachoeiras de Macacu é o maior produtor do estado do Rio de Janeiro de:", opcoes: ["Água mineral", "Petróleo", "Aço"], certa: 0, explicacao: "Graças às envasadoras de água, o município é o maior produtor de água mineral do estado (Atlas, p. 94)." },
      { enunciado: "Quais ramos de indústria se destacam em Cachoeiras de Macacu?", opcoes: ["Alimentos, construção civil e bebidas", "Petróleo, siderurgia e automóveis", "Tecidos, papel e calçados"], certa: 0, explicacao: "Entre as cerca de 100 indústrias do município, destacam-se as de alimentos, construção civil e bebidas (Atlas, p. 94)." },
      { enunciado: "Por que as indústrias de bebidas e as envasadoras de água estão em Cachoeiras de Macacu?", opcoes: ["Pela qualidade das águas e pela proximidade da Região Metropolitana", "Pelo porto do Taboado, que leva os produtos para outros países", "Pela ferrovia, que ainda transporta os produtos até Niterói"], certa: 0, explicacao: "Elas aproveitam a disponibilidade e a qualidade das águas e a proximidade do mercado da Região Metropolitana (Atlas, p. 94)." }
    ]
  },
  {
    id: "cachoeiras", nome: "Sede e Boca do Mato", subtitulo: "Pela RJ-116 até os Três Picos",
    intro: "Da Sede até Boca do Mato, siga pela RJ-116, cruze rios e cachoeiras e chegue ao Parque Estadual dos Três Picos. Pule as pedras dos rios e cuidado com os carros na estrada!",
    foto: "img/f6.jpg", legenda: "O Lontrilha e os super-heróis geológicos na Cachoeira das Sete Quedas. Elaboração: Marcus Cambra. Atlas Macacu, p. 86.",
    item: "gota",
    cartas: [
      { titulo: "Cachoeira das Sete Quedas", texto: "É uma das muitas cachoeiras do município. Foi lá que o Lontrilha fechou o “rolezão” com os super-heróis geológicos.", pagina: "85–86" },
      { titulo: "Três Picos", texto: "O Parque Estadual dos Três Picos foi criado em 2002 e é uma unidade de conservação de proteção integral.", pagina: "89" },
      { titulo: "Terra de nascentes", texto: "As inúmeras nascentes garantem a ótima qualidade das águas do rio Macacu no seu alto curso.", pagina: "75" }
    ],
    perguntas: [
      { enunciado: "O Parque Estadual dos Três Picos é uma unidade de conservação de:", opcoes: ["Proteção integral", "Uso industrial", "Mineração"], certa: 0, explicacao: "Criado em 2002, o Parque Estadual dos Três Picos é uma unidade de proteção integral (Atlas, p. 89)." },
      { enunciado: "O que garante a ótima qualidade das águas do rio Macacu no seu alto curso?", opcoes: ["A presença de inúmeras nascentes", "As obras de retificação do rio", "As represas das indústrias"], certa: 0, explicacao: "A presença de inúmeras nascentes garante a ótima qualidade das águas no alto curso (Atlas, p. 75)." },
      { enunciado: "Em qual cachoeira o Lontrilha fechou o “rolezão” com os super-heróis geológicos?", opcoes: ["Sete Quedas", "São Joaquim", "Cachoeira do Salto"], certa: 0, explicacao: "O passeio terminou na linda cachoeira das Sete Quedas (Atlas, p. 86)." }
    ]
  },
  {
    id: "serra", nome: "A Serra", subtitulo: "Escarpa acima até o Pico da Caledônia",
    intro: "Última etapa! Suba a escarpa da serra desviando das pedras que rolam e das enxurradas, até chegar às nascentes e ao topo mais alto do município: o Pico da Caledônia, com 2.219 metros.",
    foto: "img/f7.jpg", legenda: "Vista do alto da serra com as mascotes. Fonte: Miguel Tupinambá. Atlas Macacu, p. 61.",
    item: "cristal",
    cartas: [
      { titulo: "Ponto culminante", texto: "O Pico da Caledônia, na divisa com Nova Friburgo, é o ponto mais alto do município, com 2.219 metros de altitude.", pagina: "84" },
      { titulo: "Granito antigo", texto: "O topo da Caledônia é sustentado pelo granito da Suíte Nova Friburgo, uma rocha de 480 a 450 milhões de anos.", pagina: "84" },
      { titulo: "Escarpa que recua", texto: "A escarpa da serra vem recuando há milhões de anos, como um bolo cortado pelas bordas, pela ação dos rios, enxurradas e deslizamentos.", pagina: "63" }
    ],
    perguntas: [
      { enunciado: "Qual é o ponto mais alto de Cachoeiras de Macacu?", opcoes: ["Pico da Caledônia", "Pedra do Colégio", "Morro do André"], certa: 0, explicacao: "O Pico da Caledônia, com 2.219 metros, é o ponto culminante do município (Atlas, p. 84)." },
      { enunciado: "Qual rocha sustenta o topo do Pico da Caledônia?", opcoes: ["O granito da Suíte Nova Friburgo", "O sienito da Serra do Soarinho", "O calcário das cavernas da serra"], certa: 0, explicacao: "O topo é sustentado pelo granito da Suíte Nova Friburgo, de 480 a 450 milhões de anos (Atlas, p. 84)." },
      { enunciado: "O que faz a escarpa da serra recuar há milhões de anos?", opcoes: ["Os rios, as enxurradas e os deslizamentos", "O peso das cidades construídas na serra", "As ondas do mar que batem na serra"], certa: 0, explicacao: "A escarpa recua pelo trabalho erosivo dos rios, das enxurradas e dos deslizamentos (Atlas, p. 63)." }
    ]
  }
];

// ===== Fase extra: cada personagem tem uma fase sobre a sua "esfera" =====
window.FASES_EXTRAS = {
  lontrilha: {
    id: "x_lontrilha", extra: true, nome: "Circuito das águas", subtitulo: "Fase extra do Lontrilha",
    intro: "O Lontrilha caminha muito por estas bandas! Na fase extra, faça o rolé pelo circuito das águas, no alto curso do rio Macacu: cachoeiras, corredeiras, poços e balneários. Pule as raízes e as pedras da trilha e não caia nos poços!",
    foto: "img/e_lontrilha.jpg", legenda: "Cachoeira do circuito das águas. Atlas Macacu, p. 85.",
    item: "folha",
    cartas: [
      { titulo: "Circuito das águas", texto: "As cachoeiras de São Joaquim, Terceira Dimensão e Sete Quedas correm sobre os gnaisses do Grupo São Fidélis.", pagina: "85" },
      { titulo: "Poços e balneários", texto: "Poço Samambaia, Poço Tenebroso, Lagoa Azul, Balneário da Boa Vista, Poço do Valério e Poço das Bruxas ficam no alto curso da bacia do rio Macacu.", pagina: "85" },
      { titulo: "Esculpidos pelos rios", texto: "Cachoeiras, corredeiras, poços e prainhas resultam do incessante trabalho erosivo dos rios sobre rochas e sedimentos.", pagina: "85" }
    ],
    perguntas: [
      { enunciado: "Sobre qual rocha correm as cachoeiras de São Joaquim, Terceira Dimensão e Sete Quedas?", opcoes: ["Gnaisse", "Calcário", "Arenito"], certa: 0, explicacao: "Elas correm sobre os gnaisses do Grupo São Fidélis (Atlas, p. 85)." },
      { enunciado: "Onde fica o circuito das águas do município?", opcoes: ["No alto curso da bacia do rio Macacu", "Na foz do rio Macacu, na Baía de Guanabara", "Na planície do rio Caceribu, em Itaboraí"], certa: 0, explicacao: "O circuito das águas está no alto curso da bacia do rio Macacu (Atlas, p. 85)." },
      { enunciado: "Como se formam as cachoeiras, os poços e as corredeiras?", opcoes: ["Pelo trabalho erosivo dos rios sobre as rochas", "Pela construção de represas ao longo dos rios", "Pelo derretimento de antigas geleiras da serra"], certa: 0, explicacao: "São formas resultantes do incessante trabalho erosivo dos rios (Atlas, p. 85)." }
    ]
  },
  litosfera: {
    id: "x_litosfera", extra: true, nome: "Viagem no tempo das rochas", subtitulo: "Fase extra da Litosfera",
    intro: "A Litosfera mostra a sua “tatuagem”, o mapa geológico, e leva você numa viagem de mais de 600 milhões de anos. Atravesse os paredões rochosos, desviando dos matacões que despencam das encostas e das fendas no caminho!",
    foto: "img/e_litosfera.jpg", legenda: "Mapa geológico de Cachoeiras de Macacu. Elaboração: CIGEO. Atlas Macacu, p. 54.",
    item: "cristal",
    cartas: [
      { titulo: "Supercontinente Gondwana", texto: "Há cerca de 630 milhões de anos, a Pirosfera e a Litosfera começaram a juntar antigos continentes no Gondwana: América do Sul, África, Austrália, Índia e Antártica.", pagina: "56" },
      { titulo: "Lava e fundo do mar", texto: "Os gnaisses do Complexo Rio Negro e da Gleba Ribeira eram lavas de ilhas vulcânicas; os do Grupo São Fidélis eram sedimentos de um antigo fundo oceânico.", pagina: "56" },
      { titulo: "Queda de matacões", texto: "Os desplacamentos dos paredões rochosos geram quedas de matacões, imensos blocos de rocha, no pé das encostas íngremes.", pagina: "82" }
    ],
    perguntas: [
      { enunciado: "Quais terras formavam o supercontinente Gondwana?", opcoes: ["América do Sul, África, Austrália, Índia e Antártica", "Europa, Ásia, América do Norte e Groenlândia", "América do Sul, Europa, Ásia e América Central"], certa: 0, explicacao: "O Gondwana reunia as atuais América do Sul, África, Austrália, Índia e Antártica (Atlas, p. 56)." },
      { enunciado: "Os gnaisses do Grupo São Fidélis já foram:", opcoes: ["Sedimentos de um antigo fundo oceânico", "Lavas recentes de vulcões ainda ativos", "Restos de geleiras que cobriam a serra"], certa: 0, explicacao: "Eram sedimentos de antigo fundo oceânico, depois transformados pelo metamorfismo (Atlas, p. 56)." },
      { enunciado: "O que são matacões?", opcoes: ["Imensos blocos rochosos", "Pequenos grãos de areia", "Camadas de solo fértil"], certa: 0, explicacao: "Matacões são imensos blocos rochosos que caem dos paredões (Atlas, p. 82)." }
    ]
  },
  hidrosfera: {
    id: "x_hidrosfera", extra: true, nome: "O giro das águas", subtitulo: "Fase extra da Hidrosfera", rio: true,
    intro: "No verão, a Hidrosfera “chora” bastante! Acompanhe as águas da chuva até os rios e desça a correnteza. Desvie dos troncos, das ondas de cheia e do lixo jogado no rio, que polui as nossas águas.",
    foto: "img/e_hidrosfera.jpg", legenda: "Hidrografia e nascentes de Cachoeiras de Macacu. Elaboração: CIGEO. Atlas Macacu, p. 77.",
    item: "gota",
    cartas: [
      { titulo: "Ciclo hidrológico", texto: "A Hidrosfera está sempre dando um giro entre a Litosfera e a Atmosfera, passando pelos três estados físicos da água. No verão, ela “chora” bastante: são as chuvas.", pagina: "74" },
      { titulo: "Canal de Imunana", texto: "Na década de 1940, o canal de Imunana desviou o curso do rio Macacu para a bacia do rio Guapimirim, para conter enchentes e drenar áreas para a agropecuária.", pagina: "75" },
      { titulo: "Águas subterrâneas", texto: "Aquíferos são rochas capazes de armazenar e fornecer água. Os poços profundos nas rochas metamórficas abastecem a indústria das águas minerais.", pagina: "78" }
    ],
    perguntas: [
      { enunciado: "Em que época do ano a Hidrosfera “chora” mais em Cachoeiras de Macacu?", opcoes: ["No verão", "No inverno", "No outono"], certa: 0, explicacao: "Nos meses de verão, com a atmosfera aquecida e úmida, chove bastante (Atlas, p. 74)." },
      { enunciado: "Para onde o canal de Imunana desviou o curso do rio Macacu?", opcoes: ["Para a bacia do rio Guapimirim", "Para a bacia do rio Paraíba do Sul", "Para as lagoas da Região dos Lagos"], certa: 0, explicacao: "O canal de Imunana, dos anos 1940, desviou o rio Macacu para a bacia do rio Guapimirim (Atlas, p. 75)." },
      { enunciado: "Como se chamam as rochas capazes de armazenar e fornecer água subterrânea?", opcoes: ["Aquíferos", "Matacões", "Diques"], certa: 0, explicacao: "Aquíferos são rochas que armazenam e transmitem água em quantidade suficiente para diversos usos (Atlas, p. 78)." }
    ]
  },
  pirosfera: {
    id: "x_pirosfera", extra: true, nome: "O fogo da Terra", subtitulo: "Fase extra da Pirosfera",
    intro: "A Pirosfera é o magma que caminha por baixo da Litosfera e às vezes a atravessa! Viaje pelo interior quente da Terra: pule as fendas de magma e espere o momento certo para passar pelos jatos de lava.",
    foto: "img/e_pirosfera.jpg", legenda: "Estruturas formadas pelas injeções de magma na crosta. Atlas Macacu, p. 59.",
    item: "cristal",
    cartas: [
      { titulo: "Diques de diabásio", texto: "Na abertura do Oceano Atlântico Sul, o magma subiu por fraturas da Litosfera e, ao esfriar, formou os diques de diabásio do nosso município.", pagina: "59" },
      { titulo: "Ponto quente", texto: "A Serra do Soarinho tem rochas alcalinas de 80 a 53 milhões de anos, formadas pela passagem sobre um “ponto quente” do manto da Terra.", pagina: "85" },
      { titulo: "Esteira rolante", texto: "O magma se movimenta como uma esteira rolante no interior do planeta e faz a Litosfera se mover junto: é a tectônica de placas.", pagina: "53" }
    ],
    perguntas: [
      { enunciado: "Quando o magma subiu pelas fraturas e esfriou, formou rochas chamadas:", opcoes: ["Diques de diabásio", "Gnaisses do São Fidélis", "Sedimentos quaternários"], certa: 0, explicacao: "Nos caminhos da sua subida, o magma esfriou e gerou os diques de diabásio (Atlas, p. 59)." },
      { enunciado: "A Serra do Soarinho se formou pela passagem sobre:", opcoes: ["Um ponto quente do manto", "Uma geleira muito antiga", "Um antigo recife de corais"], certa: 0, explicacao: "As rochas alcalinas do Soarinho se formaram pela passagem sobre um ponto quente do manto (Atlas, p. 85)." },
      { enunciado: "Como o Atlas descreve o movimento do magma no interior da Terra?", opcoes: ["Como uma esteira rolante", "Como um rio congelado", "Como uma nuvem parada"], certa: 0, explicacao: "O magma se movimenta como uma esteira rolante, movendo as placas da Litosfera (Atlas, p. 53)." }
    ]
  },
  atmosfera: {
    id: "x_atmosfera", extra: true, nome: "Voo sobre a serra", subtitulo: "Fase extra da Atmosfera", voo: true,
    intro: "A Atmosfera é “muito temperamental”: vive mudando de temperatura, umidade e ventos! Nesta fase você voa. Toque ou aperte Espaço para subir e desvie das nuvens de tempestade, dos raios e da fumaça dos gases poluentes.",
    foto: "img/e_atmosfera.jpg", legenda: "Temperatura média do mês mais frio. Fonte: CHELSA. Atlas Macacu, p. 68.",
    item: "gota",
    cartas: [
      { titulo: "Muito temperamental", texto: "A Atmosfera muda de temperatura, umidade e ventos conforme é aquecida pelo Sol e troca calor com a Litosfera e a Hidrosfera.", pagina: "68" },
      { titulo: "Clima da serra", texto: "O clima do município é predominantemente tropical. No norte, as altitudes elevadas deixam as temperaturas mais amenas: o mês mais frio tem média abaixo de 18 °C.", pagina: "68" },
      { titulo: "Gases poluentes", texto: "Há décadas, a Atmosfera vem sofrendo profundas transformações causadas pela emissão de gases poluentes.", pagina: "68" }
    ],
    perguntas: [
      { enunciado: "Por que o norte do município tem temperaturas mais amenas?", opcoes: ["Por causa das altitudes elevadas da serra", "Por causa da proximidade com o mar", "Por causa das indústrias da região"], certa: 0, explicacao: "As temperaturas são mais amenas no norte em razão das altitudes elevadas (Atlas, p. 68)." },
      { enunciado: "O clima de Cachoeiras de Macacu é predominantemente:", opcoes: ["Tropical", "Desértico", "Polar"], certa: 0, explicacao: "O clima do município é predominantemente tropical, semisseco e litorâneo (Atlas, p. 68)." },
      { enunciado: "O que vem transformando a Atmosfera há décadas, segundo o Atlas?", opcoes: ["A emissão de gases poluentes", "O movimento das placas tectônicas", "O vaivém das marés na baía"], certa: 0, explicacao: "A Atmosfera vem sofrendo transformações pela emissão de gases poluentes (Atlas, p. 68)." }
    ]
  }
};
