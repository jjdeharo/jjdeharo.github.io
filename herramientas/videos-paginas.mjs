// SPDX-License-Identifier: AGPL-3.0-or-later
// Cómo se hacen los vídeos (ADR 39): videos/ explica el proceso y videos/ID/, lo destacable de cada uno, qué hizo cada modelo y sus
// fuentes completas; en los otros cuatro idiomas, lo mismo en …/ca/, /gl/, /eu/ y /en/. Los datos están en datos/fuentes.json, y el texto del proceso, aquí.
// Las enlazan las descripciones de YouTube y los créditos de los vídeos, así que sus direcciones no se cambian.
// Lo llama construir.mjs: las páginas no se editan a mano.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { ESCUDO } from './paginas.mjs';

const SITIO = 'https://jjdeharo.github.io/';
const T = {
  es: {
    como: 'Cómo se hacen los vídeos', de: 'Cómo se ha hecho', ver: 'Ver el vídeo', detalles: 'Lo destacable', quien: 'Qué hizo cada modelo', fuentes: 'Fuentes', articulos: 'Artículos',
    niveles: { texto: 'Texto completo', resumen: 'Resumen', referencia: 'Solo la referencia' },
    aviso: 'La etiqueta de cada artículo indica qué consultó la IA: el texto completo (entero o las partes que necesitaba), solo el resumen o solo la referencia, es decir, que el artículo existe y sus datos son correctos.',
    que: (t) => `Qué hizo cada modelo de IA en el vídeo «${t}», qué tiene de particular y todas sus fuentes.`, mas: 'Detalles y fuentes', min: (s) => `${Math.round(s / 60)} min` },
  ca: {
    como: 'Com es fan els vídeos', de: 'Com s’ha fet', ver: 'Mira el vídeo', detalles: 'El més destacable', quien: 'Què va fer cada model', fuentes: 'Fonts', articulos: 'Articles',
    niveles: { texto: 'Text complet', resumen: 'Resum', referencia: 'Només la referència' },
    aviso: 'L’etiqueta de cada article indica què va consultar la IA: el text complet (sencer o les parts que necessitava), només el resum o només la referència, és a dir, que l’article existeix i les dades són correctes.',
    que: (t) => `Què va fer cada model d’IA al vídeo «${t}», què té de particular i totes les fonts.`, mas: 'Detalls i fonts', min: (s) => `${Math.round(s / 60)} min` },
  gl: {
    como: 'Como se fan os vídeos', de: 'Como se fixo', ver: 'Ver o vídeo', detalles: 'O máis destacable', quien: 'Que fixo cada modelo', fuentes: 'Fontes', articulos: 'Artigos',
    niveles: { texto: 'Texto completo', resumen: 'Resumo', referencia: 'Só a referencia' },
    aviso: 'A etiqueta de cada artigo indica que consultou a IA: o texto completo (enteiro ou as partes que necesitaba), só o resumo ou só a referencia, é dicir, que o artigo existe e os seus datos son correctos.',
    que: (t) => `Que fixo cada modelo de IA no vídeo «${t}», que ten de particular e todas as súas fontes.`, mas: 'Detalles e fontes', min: (s) => `${Math.round(s / 60)} min` },
  eu: {
    como: 'Nola egiten diren bideoak', de: 'Nola egin den', ver: 'Ikusi bideoa', detalles: 'Aipagarriena', quien: 'Zer egin zuen eredu bakoitzak', fuentes: 'Iturriak', articulos: 'Artikuluak',
    niveles: { texto: 'Testu osoa', resumen: 'Laburpena', referencia: 'Erreferentzia soilik' },
    aviso: 'Artikulu bakoitzaren etiketak adierazten du zer kontsultatu zuen AAk: testu osoa (osorik edo behar zituen zatiak), laburpena soilik edo erreferentzia soilik, hau da, artikulua badela eta haren datuak zuzenak direla.',
    que: (t) => `Zer egin zuen AA eredu bakoitzak «${t}» bideoan, zer duen berezia eta iturri guztiak.`, mas: 'Xehetasunak eta iturriak', min: (s) => `${Math.round(s / 60)} min` },
  en: {
    como: 'How the videos are made', de: 'How it was made', ver: 'Watch the video', detalles: 'Highlights', quien: 'What each model did', fuentes: 'Sources', articulos: 'Papers',
    niveles: { texto: 'Full text', resumen: 'Abstract', referencia: 'Reference only' },
    aviso: 'The label on each paper shows what the AI consulted: the full text (all of it or the parts it needed), only the abstract, or only the reference, meaning that the paper exists and its details are correct.',
    que: (t) => `What each AI model did in the video “${t}”, what is special about it and all its sources.`, mas: 'Details and sources', min: (s) => `${Math.round(s / 60)} min` },
};
const PROCESO = {
  es: (n) => `<p>Los vídeos de biología de la Escuela Bilateria se hacen con inteligencia artificial, pero sin generadores de vídeo. La IA escribe un programa que dibuja la animación, y el ordenador la convierte en vídeo. Por eso se puede corregir cualquier detalle, desde una molécula hasta un rótulo.</p>
<h2>Qué hace cada modelo</h2>
<p>Este es el reparto en los vídeos más recientes. En la página de cada uno está el suyo.</p>
<table><tbody>
<tr><th scope="row">Coordinación, guion, dibujos, animación y música</th><td>Claude Opus 5.6</td></tr>
<tr><th scope="row">Revisión del guion</th><td>Claude Fable 5.2</td></tr>
<tr><th scope="row">Revisión de las imágenes</th><td>Otros agentes de Claude Opus 5.6</td></tr>
<tr><th scope="row">Voz</th><td>Gemini</td></tr>
<tr><th scope="row">Traducción al catalán</th><td>Claude Opus 5.6, con una segunda lectura de GPT-6.2 Sol</td></tr>
</tbody></table>
<p>Donde más se nota el modelo es en los dibujos: con Opus 5.5, los resultados eran mediocres; los hizo sobre todo Fable 5.2 hasta que Opus 5.6 mejoró lo suficiente. También importa que ningún trabajo lo revise el mismo agente que lo ha hecho.</p>
<h2>Paso a paso</h2>
<ol>
<li><strong>Qué se explica.</strong> La IA busca el tema en los currículos de Bachillerato y en las pruebas de acceso a la universidad de las comunidades autónomas.</li>
<li><strong>El guion.</strong> Parte de un caso concreto, como el pinchazo de una espina o un suero que viaja en trineo, y siempre que se puede incluye la evolución.</li>
<li><strong>La revisión del guion.</strong> Otro agente lo comprueba frase a frase con fuentes, y mira también si lo que se dirá encaja con lo que se dibujará.</li>
<li><strong>La voz.</strong> Se genera con el guion ya revisado. Un programa la compara con el texto y anota en qué momento suena cada palabra.</li>
<li><strong>Los dibujos.</strong> Cada escena se programa siguiendo la voz, de modo que las imágenes cambian con las palabras. La IA mira capturas de lo que dibuja y lo corrige. Muchas moléculas parten de su estructura real.</li>
<li><strong>La revisión de las imágenes.</strong> Otros agentes recorren el vídeo captura a captura en busca de errores científicos, rótulos tapados o escalas equivocadas.</li>
<li><strong>La música.</strong> También es un programa. Es distinta en cada vídeo y acompaña lo que se cuenta.</li>
<li><strong>El catalán.</strong> Se traducen el guion y los rótulos, y se genera otra voz. Los dibujos son los mismos.</li>
</ol>
<h2>Quién responde del resultado</h2>
<p>Juan José de Haro, doctor en Biología, elige los temas, decide cómo tienen que ser los vídeos y los ve terminados antes de publicarlos. Los guiones y las imágenes los revisa la IA, no una persona experta, y puede quedar algún error. Si encuentras uno, puedes escribirlo en el <a href="/?lang=es#buzon">buzón de la escuela</a>.</p>
<h2>Las fuentes</h2>
<p>La página de cada vídeo reúne todas sus fuentes con su enlace: libros de texto en abierto, bases de datos, organismos y artículos científicos. ${n}</p>
<h2>Equipo y coste</h2>
<p>El ordenador es un portátil normal, sin tarjeta gráfica dedicada. Hace falta una suscripción a Claude, en este caso Max 5x, porque los dibujos gastan mucho. ChatGPT Team se usa para una parte de las revisiones y no es imprescindible. La voz sale gratis con la API de Gemini, con un límite diario, y el resto son programas libres.</p>
<h2>Los vídeos, uno a uno</h2>`,
  ca: (n) => `<p>Els vídeos de biologia de l’Escuela Bilateria es fan amb intel·ligència artificial, però sense generadors de vídeo. La IA escriu un programa que dibuixa l’animació, i l’ordinador la converteix en vídeo. Per això es pot corregir qualsevol detall, des d’una molècula fins a un rètol.</p>
<h2>Què fa cada model</h2>
<p>Aquest és el repartiment en els vídeos més recents. A la pàgina de cadascun hi ha el seu.</p>
<table><tbody>
<tr><th scope="row">Coordinació, guió, dibuixos, animació i música</th><td>Claude Opus 5.6</td></tr>
<tr><th scope="row">Revisió del guió</th><td>Claude Fable 5.2</td></tr>
<tr><th scope="row">Revisió de les imatges</th><td>Altres agents de Claude Opus 5.6</td></tr>
<tr><th scope="row">Veu</th><td>Gemini</td></tr>
<tr><th scope="row">Traducció al català</th><td>Claude Opus 5.6, amb una segona lectura de GPT-6.2 Sol</td></tr>
</tbody></table>
<p>On més es nota el model és en els dibuixos: amb Opus 5.5, els resultats eren mediocres; els va fer sobretot Fable 5.2 fins que Opus 5.6 va millorar prou. També importa que cap feina la revisi el mateix agent que l’ha fet.</p>
<h2>Pas a pas</h2>
<ol>
<li><strong>Què s’explica.</strong> La IA busca el tema als currículums de Batxillerat i a les proves d’accés a la universitat de les comunitats autònomes.</li>
<li><strong>El guió.</strong> Parteix d’un cas concret, com la punxada d’una espina o un sèrum que viatja en trineu, i sempre que es pot inclou l’evolució.</li>
<li><strong>La revisió del guió.</strong> Un altre agent el comprova frase a frase amb fonts, i mira també si el que es dirà encaixa amb el que es dibuixarà.</li>
<li><strong>La veu.</strong> Es genera amb el guió ja revisat. Un programa la compara amb el text i anota en quin moment sona cada paraula.</li>
<li><strong>Els dibuixos.</strong> Cada escena es programa seguint la veu, de manera que les imatges canvien amb les paraules. La IA mira captures del que dibuixa i ho corregeix. Moltes molècules parteixen de la seva estructura real.</li>
<li><strong>La revisió de les imatges.</strong> Altres agents recorren el vídeo captura a captura buscant errors científics, rètols tapats o escales equivocades.</li>
<li><strong>La música.</strong> També és un programa. És diferent en cada vídeo i acompanya el que s’explica.</li>
<li><strong>El català.</strong> Es tradueixen el guió i els rètols, i es genera una altra veu. Els dibuixos són els mateixos. La traducció és automàtica, sense revisió professional.</li>
</ol>
<h2>Qui respon del resultat</h2>
<p>Juan José de Haro, doctor en Biologia, tria els temes, decideix com han de ser els vídeos i els veu acabats abans de publicar-los. Els guions i les imatges els revisa la IA, no una persona experta, i hi pot quedar algun error. Si en trobes un, pots escriure’l a la <a href="/?lang=ca#buzon">bústia de l’escola</a>.</p>
<h2>Les fonts</h2>
<p>La pàgina de cada vídeo reuneix totes les fonts amb el seu enllaç: llibres de text en obert, bases de dades, organismes i articles científics. ${n}</p>
<h2>Equip i cost</h2>
<p>L’ordinador és un portàtil normal, sense targeta gràfica dedicada. Cal una subscripció a Claude, en aquest cas Max 5x, perquè els dibuixos gasten molt. ChatGPT Team es fa servir per a una part de les revisions i no és imprescindible. La veu surt gratis amb l’API de Gemini, amb un límit diari, i la resta són programes lliures.</p>
<h2>Els vídeos, un per un</h2>`,
  gl: (n) => `<p>Os vídeos de bioloxía da Escuela Bilateria fanse con intelixencia artificial, pero sen xeradores de vídeo. A IA escribe un programa que debuxa a animación, e o ordenador convértea en vídeo. Por iso se pode corrixir calquera detalle, desde unha molécula ata un rótulo. Os vídeos están en castelán e en catalán.</p>
<h2>Que fai cada modelo</h2>
<p>Esta é a repartición nos vídeos máis recentes. Na páxina de cada un está a súa.</p>
<table><tbody>
<tr><th scope="row">Coordinación, guión, debuxos, animación e música</th><td>Claude Opus 5.6</td></tr>
<tr><th scope="row">Revisión do guión</th><td>Claude Fable 5.2</td></tr>
<tr><th scope="row">Revisión das imaxes</th><td>Outros axentes de Claude Opus 5.6</td></tr>
<tr><th scope="row">Voz</th><td>Gemini</td></tr>
<tr><th scope="row">Tradución ao catalán</th><td>Claude Opus 5.6, cunha segunda lectura de GPT-6.2 Sol</td></tr>
</tbody></table>
<p>Onde máis se nota o modelo é nos debuxos: con Opus 5.5, os resultados eran mediocres; fíxoos sobre todo Fable 5.2 ata que Opus 5.6 mellorou o suficiente. Tamén importa que ningún traballo o revise o mesmo axente que o fixo.</p>
<h2>Paso a paso</h2>
<ol>
<li><strong>Que se explica.</strong> A IA busca o tema nos currículos de bacharelato e nas probas de acceso á universidade das comunidades autónomas.</li>
<li><strong>O guión.</strong> Parte dun caso concreto, como a picada dunha espiña ou un soro que viaxa en zorra, e sempre que se pode inclúe a evolución.</li>
<li><strong>A revisión do guión.</strong> Outro axente compróbao frase a frase con fontes, e mira tamén se o que se dirá encaixa co que se debuxará.</li>
<li><strong>A voz.</strong> Xérase co guión xa revisado. Un programa compáraa co texto e anota en que momento soa cada palabra.</li>
<li><strong>Os debuxos.</strong> Cada escena prográmase seguindo a voz, de maneira que as imaxes cambian coas palabras. A IA mira capturas do que debuxa e corríxeo. Moitas moléculas parten da súa estrutura real.</li>
<li><strong>A revisión das imaxes.</strong> Outros axentes percorren o vídeo captura a captura na procura de erros científicos, rótulos tapados ou escalas equivocadas.</li>
<li><strong>A música.</strong> Tamén é un programa. É distinta en cada vídeo e acompaña o que se conta.</li>
<li><strong>O catalán.</strong> Tradúcense o guión e os rótulos, e xérase outra voz. Os debuxos son os mesmos.</li>
</ol>
<h2>Quen responde do resultado</h2>
<p>Juan José de Haro, doutor en Bioloxía, elixe os temas, decide como teñen que ser os vídeos e veos rematados antes de publicalos. Os guións e as imaxes revísaos a IA, non unha persoa experta, e pode quedar algún erro. Se atopas un, podes escribilo na <a href="/?lang=gl#buzon">caixa do correo da escola</a>.</p>
<h2>As fontes</h2>
<p>A páxina de cada vídeo reúne todas as súas fontes coa súa ligazón: libros de texto en aberto, bases de datos, organismos e artigos científicos. ${n}</p>
<h2>Equipo e custo</h2>
<p>O ordenador é un portátil normal, sen tarxeta gráfica dedicada. Fai falta unha subscrición a Claude, neste caso Max 5x, porque os debuxos gastan moito. ChatGPT Team úsase para unha parte das revisións e non é imprescindible. A voz sae gratis coa API de Gemini, cun límite diario, e o resto son programas libres.</p>
<h2>Os vídeos, un por un</h2>`,
  eu: (n) => `<p>Escuela Bilateriako biologia-bideoak adimen artifizialarekin egiten dira, baina bideo-sorgailurik gabe. AAk animazioa marrazten duen programa bat idazten du, eta ordenagailuak bideo bihurtzen du. Horregatik zuzendu daiteke edozein xehetasun, molekula batetik errotulu bateraino. Bideoak gaztelaniaz eta katalanez daude.</p>
<h2>Zer egiten duen eredu bakoitzak</h2>
<p>Hau da azken bideoetako banaketa. Bideo bakoitzaren orrian harena dago.</p>
<table><tbody>
<tr><th scope="row">Koordinazioa, gidoia, marrazkiak, animazioa eta musika</th><td>Claude Opus 5.6</td></tr>
<tr><th scope="row">Gidoiaren berrikuspena</th><td>Claude Fable 5.2</td></tr>
<tr><th scope="row">Irudien berrikuspena</th><td>Claude Opus 5.6ren beste agente batzuk</td></tr>
<tr><th scope="row">Ahotsa</th><td>Gemini</td></tr>
<tr><th scope="row">Katalanerako itzulpena</th><td>Claude Opus 5.6, GPT-6.2 Solen bigarren irakurketa batekin</td></tr>
</tbody></table>
<p>Marrazkietan nabaritzen da gehien eredua: Opus 5.5ekin, emaitzak kaskarrak ziren; batez ere Fable 5.2k egin zituen, Opus 5.6 behar beste hobetu zen arte. Garrantzitsua da, halaber, lan bat egin duen agenteak berak ez berrikustea.</p>
<h2>Urratsez urrats</h2>
<ol>
<li><strong>Zer azaltzen den.</strong> AAk gaia bilatzen du Batxilergoko curriculumetan eta autonomia-erkidegoetan unibertsitatera sartzeko egiten diren probetan.</li>
<li><strong>Gidoia.</strong> Kasu zehatz batetik abiatzen da, hala nola arantza baten ziztadatik edo leran bidaiatzen duen serum batetik, eta ahal den guztietan eboluzioa sartzen du.</li>
<li><strong>Gidoiaren berrikuspena.</strong> Beste agente batek esaldiz esaldi egiaztatzen du iturriekin, eta esango dena marraztuko denarekin bat datorren ere begiratzen du.</li>
<li><strong>Ahotsa.</strong> Gidoia berrikusi ondoren sortzen da. Programa batek testuarekin alderatzen du, eta hitz bakoitza zein unetan entzuten den idazten du.</li>
<li><strong>Marrazkiak.</strong> Eszena bakoitza ahotsari jarraituz programatzen da, irudiak hitzekin batera alda daitezen. AAk marrazten duenaren pantaila-argazkiak begiratzen ditu, eta zuzendu egiten du. Molekula asko beren benetako egituratik abiatuta marrazten dira.</li>
<li><strong>Irudien berrikuspena.</strong> Beste agente batzuek bideoa irudiz irudi aztertzen dute, akats zientifikoen, estalitako errotuluen edo eskala okerren bila.</li>
<li><strong>Musika.</strong> Hori ere programa bat da. Desberdina da bideo bakoitzean, eta kontatzen dena laguntzen du.</li>
<li><strong>Katalana.</strong> Gidoia eta errotuluak itzultzen dira, eta beste ahots bat sortzen da. Marrazkiak berberak dira.</li>
</ol>
<h2>Nor den emaitzaren erantzule</h2>
<p>Juan José de Harok, biologian doktoreak, gaiak aukeratzen ditu, bideoak nolakoak izango diren erabakitzen du eta amaituta ikusten ditu argitaratu aurretik. Gidoiak eta irudiak AAk berrikusten ditu, ez aditu batek, eta baliteke akatsen bat geratzea. Bat aurkitzen baduzu, <a href="/?lang=eu#buzon">eskolako postontzian</a> idatz dezakezu.</p>
<h2>Iturriak</h2>
<p>Bideo bakoitzaren orriak iturri guztiak biltzen ditu, estekekin: testuliburu irekiak, datu-baseak, erakundeak eta artikulu zientifikoak. ${n}</p>
<h2>Ekipoa eta kostua</h2>
<p>Ordenagailua eramangarri arrunt bat da, txartel grafiko dedikaturik gabea. Claudeko harpidetza bat behar da, kasu honetan Max 5x, marrazkiek asko gastatzen dutelako. ChatGPT Team berrikuspenen zati baterako erabiltzen da, eta ez da ezinbestekoa. Ahotsa doakoa da Geminiren APIarekin, eguneko muga batekin, eta gainerakoak programa libreak dira.</p>
<h2>Bideoak, banan-banan</h2>`,
  en: (n) => `<p>The biology videos of Escuela Bilateria are made with artificial intelligence, but without video generators. The AI writes a program that draws the animation, and the computer turns it into a video. That is why any detail can be corrected, from a molecule to a label. The videos are in Spanish and Catalan.</p>
<h2>What each model does</h2>
<p>This is how the work is shared out in the most recent videos. Each video’s own page shows who did what.</p>
<table><tbody>
<tr><th scope="row">Coordination, script, drawings, animation and music</th><td>Claude Opus 5.6</td></tr>
<tr><th scope="row">Script review</th><td>Claude Fable 5.2</td></tr>
<tr><th scope="row">Image review</th><td>Other Claude Opus 5.6 agents</td></tr>
<tr><th scope="row">Voice</th><td>Gemini</td></tr>
<tr><th scope="row">Translation into Catalan</th><td>Claude Opus 5.6, with a second reading by GPT-6.2 Sol</td></tr>
</tbody></table>
<p>The choice of model matters most in the drawings: with Opus 5.5, the results were mediocre; Fable 5.2 did most of them until Opus 5.6 had improved enough. It also matters that no work is reviewed by the same agent that did it.</p>
<h2>Step by step</h2>
<ol>
<li><strong>What to explain.</strong> The AI looks for the topic in the curricula for Bachillerato (the last two years of secondary school in Spain) and in the university entrance exams of Spain’s autonomous communities.</li>
<li><strong>The script.</strong> It starts from a specific case, such as a prick from a thorn or an antiserum travelling by dog sled, and includes evolution whenever possible.</li>
<li><strong>The script review.</strong> Another agent checks it sentence by sentence against sources, and also looks at whether what will be said matches what will be drawn.</li>
<li><strong>The voice.</strong> It is generated once the script has been reviewed. A program compares it with the text and records when each word is heard.</li>
<li><strong>The drawings.</strong> Each scene is programmed to follow the voice, so that the images change with the words. The AI looks at screenshots of what it draws and corrects it. Many of the molecular drawings are based on the real structure.</li>
<li><strong>The image review.</strong> Other agents go through the video screenshot by screenshot, looking for scientific errors, hidden labels or wrong scales.</li>
<li><strong>The music.</strong> It is a program too. It is different in each video and follows the story.</li>
<li><strong>The Catalan version.</strong> The script and the labels are translated, and another voice is generated. The drawings are the same.</li>
</ol>
<h2>Who is responsible for the result</h2>
<p>Juan José de Haro, who holds a PhD in Biology, chooses the topics, decides what the videos should be like and watches the finished videos before publishing them. The scripts and images are reviewed by AI, not by a human expert, and some errors may remain. If you find one, you can report it via the <a href="/?lang=en#buzon">school mailbox</a>.</p>
<h2>The sources</h2>
<p>Each video’s page lists all its sources with links: open textbooks, databases, organisations and scientific papers. ${n}</p>
<h2>Equipment and cost</h2>
<p>The computer is an ordinary laptop without a dedicated graphics card. A Claude subscription is needed, in this case Max 5x, because creating the drawings uses up much of its allowance. ChatGPT Team is used for part of the reviews and is not essential. The voice is free with the Gemini API, within a daily limit, and everything else is free software.</p>
<h2>The videos, one by one</h2>`,
};
const RECUENTO = {
  es: (c) => `De los ${c.total} artículos, la IA consultó el texto completo de ${c.texto} y solo el resumen de ${c.resumen}. De los ${c.referencia} restantes solo consta que comprobara la referencia. En cada artículo se indica cuál es el caso.`,
  ca: (c) => `Dels ${c.total} articles, la IA va consultar el text complet de ${c.texto} i només el resum de ${c.resumen}. Dels ${c.referencia} restants només consta que en comprovés la referència. A cada article s’indica quin és el cas.`,
  gl: (c) => `Dos ${c.total} artigos, a IA consultou o texto completo de ${c.texto} e só o resumo de ${c.resumen}. Dos ${c.referencia} restantes só consta que comprobase a referencia. En cada artigo indícase cal é o caso.`,
  eu: (c) => `Guztira ${c.total} artikulu daude. AAk ${c.texto} artikuluren testu osoa kontsultatu zuen, eta beste ${c.resumen} artikuluren laburpena soilik. Gainerako ${c.referencia} artikuluei dagokienez, erreferentzia egiaztatu zuela baino ez dago jasota. Artikulu bakoitzean adierazten da zein den kasua.`,
  en: (c) => `Of the ${c.total} papers, the AI consulted the full text of ${c.texto} and only the abstract of ${c.resumen}. For the remaining ${c.referencia}, there is only a record of it checking the reference. Each paper is labelled to show what the AI consulted.`,
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fuera = (s) => s.replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http');
// En cada idioma cambian la «y» que une a los autores y el «En» de los capítulos, no los títulos
const Y = { ca: 'i', gl: 'e', eu: 'eta', en: 'and' }, EN = { ca: 'A', gl: 'En', eu: 'In', en: 'In' };
const enLengua = (c, l) => { if (l === 'es') return c; const i = c.indexOf(' ('); return (c.slice(0, i).replace(/ y (?=[^,]+(, [^,]+)?$)/, ` ${Y[l]} `) + c.slice(i)).replace('. En <i>', `. ${EN[l]} <i>`); };
// Los vídeos y sus nombres están en castellano y en catalán, y los nombres no se traducen (ADR 9): en los demás idiomas, en castellano
const deVideo = (l) => (l === 'ca' ? 'ca' : 'es');

export function videosPaginas({ RAIZ, apps, temas, idiomas, version, astros }) {
  const leer = (f) => JSON.parse(fs.readFileSync(new URL(f, RAIZ), 'utf8')), datos = leer('datos/fuentes.json'), videos = leer('datos/videos.json');
  const crudo = (f) => fs.readFileSync(new URL(f, RAIZ), 'utf8'), sala = temas.find((t) => t.id === 'salon');
  const sello = createHash('sha1').update(crudo('recursos/estilos.css') + crudo('recursos/videos.css') + crudo('recursos/videos.js')).digest('hex').slice(0, 8);
  // La cabecera es la de la escuela, sacada de su plantilla, con los textos de cada idioma ya puestos: si cambia allí, cambia aquí
  const ventana = {}; new Function('window', crudo('recursos/textos.js'))(ventana);
  const texto = (l, k, ...a) => { const v = ventana.TEXTOS[l]?.[k] ?? ventana.TEXTOS.es[k]; return typeof v === 'function' ? v(...a) : v; };
  const suya = crudo('herramientas/plantilla.html').match(/<header>[\s\S]*?<\/header>/)[0].replace('{{ESCUDO}}', () => ESCUDO).replace('{{ASTROS}}', () => astros);
  const cabecera = (l) => suya.replace('href="#"', `href="/?lang=${l}"`)
    .replace(/<([a-z]+)([^>]*) data-ka="([^"]*)"([^>]*)>/g, (_, n, antes, ka, despues) => { let e = antes + despues; for (const x of ka.split(';')) { const [at, k] = x.split(':'); e = e.replace(new RegExp(` ${at}="[^"]*"`), '') + ` ${at}="${esc(texto(l, k))}"`; } return `<${n}${e}>`; })
    .replace(/ data-k="([^"]*)">[^<]*/g, (_, k) => `>${esc(texto(l, k))}`)
    .replace(/(<span id="idioma-codigo"[^>]*>)ES/, `$1${l.toUpperCase()}`)
    .replace(/(<button type="button" id="tema" aria-label=")[^"]*/, `$1${esc(texto(l, 'ver_noche'))}`).replace('<span>Ver de noche</span>', `<span>${esc(texto(l, 'ver_noche'))}</span>`)
    .replace('<form role="search" id="buscador">', `<form role="search" id="buscador" action="/" data-lengua="${l}">`);
  // Los temas y, dentro de cada uno, los vídeos, en el orden del libro de Biología (ADR 37)
  const puesto = (id) => { const a = apps.find((x) => x.id === id); return a ? sala.apartados.findIndex(([x]) => `salon:${x}` === a.temas[0]) * 100 + a.lugar : 1e4; }, enOrden = Object.keys(datos).sort((a, b) => puesto(a) - puesto(b));
  const ruta = (id, l) => `videos/${id ? id + '/' : ''}${l === 'es' ? '' : l + '/'}`;
  const nombre = (id, l) => videos[id][deVideo(l)].titulo, enSuLengua = (l) => (l === deVideo(l) ? '' : ' lang="es"'), salon = (id, l) => `/?lang=${l}#salon/${apps.find((a) => a.id === id).temas[0].split(':')[1]}/${id}`;
  const marco = (id, l, titulo, descripcion, cuerpo, imagen) => `<!doctype html>
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- La hace herramientas/videos-paginas.mjs: no se edita -->
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)} · Escuela Bilateria</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="author" content="Juan José de Haro">
<link rel="canonical" href="${SITIO}${ruta(id, l)}">
${Object.keys(T).map((x) => `<link rel="alternate" hreflang="${x}" href="${SITIO}${ruta(id, x)}">`).join('\n')}
<link rel="icon" href="/recursos/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/recursos/estilos.css?v=${sello}">
<link rel="stylesheet" href="/recursos/videos.css?v=${sello}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Escuela Bilateria">
<meta property="og:url" content="${SITIO}${ruta(id, l)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:image" content="${SITIO}${imagen}">
<meta name="twitter:card" content="summary_large_image">
<script>document.documentElement.dataset.tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'; try { const a = JSON.parse(localStorage.getItem('bilateria-accesible')) || {}; for (const k of ['letra', 'espacio', 'calma']) if (a[k]) document.documentElement.dataset[k] = a[k]; } catch { /* sin nada guardado */ }</script>
</head>
<body class="dentro">
${cabecera(l)}
<main>
<section id="vista" style="--pared:${sala.pared};--letra:${sala.texto}">
<div class="cabeza"><div class="franja"><a class="volver" href="/?lang=${l}#salon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7M19 12H5"/></svg>${esc(idiomas[l]?.temas.salon.nombre || sala.nombre)}</a><div class="linea">${id ? `<p class="titulo-franja"><a href="/${ruta('', l)}">${T[l].como}</a></p>` : `<h2 class="titulo-franja">${T[l].como}</h2>`}<button type="button" class="acciones" id="acciones" aria-haspopup="true" aria-expanded="false" data-que="${esc(titulo)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg><span>${esc(texto(l, 'acciones'))}</span></button></div></div></div>
<div class="videos" id="contenido">
${cuerpo}
</div>
</section>
</main>
<div id="menu" popover role="dialog" aria-label="${esc(texto(l, 'compartir'))}"></div>
<footer><p>${texto(l, 'pie', version).replace('href="#creditos"', `href="/?lang=${l}#creditos"`).replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http')}</p></footer>
<script id="textos" type="application/json">${JSON.stringify(Object.fromEntries(['ver_noche', 'ver_dia', 'tam_texto', 'tam_niveles', 'mas_espacio', 'sin_movimiento', 'compartir', 'enviar', 'copiar', 'copiado'].map((k) => [k, texto(l, k)]))).replace(/</g, '\\u003c')}</script>
<script src="/recursos/videos.js?v=${sello}"></script>
</body>
</html>
`;
  const lista = (citas) => `<ul class="citas">\n${citas.map((c) => `<li>${c}</li>`).join('\n')}\n</ul>`;
  const articulo = (a, l) => {
    const u = a.url || `https://doi.org/${a.doi}`;
    if (!a.leido) console.warn(`Sin decir qué se leyó: ${u}`);
    return `${enLengua(a.cita, l)} <a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a> <span class="leido ${a.leido}">${T[l].niveles[a.leido]}</span>`;
  };
  const deUno = (id, l) => {
    const t = T[l], v = datos[id], titulo = nombre(id, l);
    return marco(id, l, titulo + ' · ' + t.de, t.que(titulo), `<h1${enSuLengua(l)}>${esc(titulo)}</h1>
<a class="entrar" href="${salon(id, l)}">${t.ver}</a>
<h2>${t.detalles}</h2>
<ul class="puntos">
${v.detalles.map((x) => `<li>${x[l]}</li>`).join('\n')}
</ul>
<h2>${t.quien}</h2>
<table><tbody>
${v.trabajo.map(([r, q]) => `<tr><th scope="row">${r[l]}</th><td>${q[l] || q}</td></tr>`).join('\n')}
</tbody></table>
<h2 id="fuentes">${t.fuentes}</h2>
${v.nota ? `<p>${v.nota[l]}</p>\n` : ''}${v.secciones.map((s) => `<h3>${esc(s.titulo[l])}</h3>\n${lista(s.citas.map((c) => typeof c === 'string' ? c : c[l]).filter(Boolean).map(fuera))}`).join('\n')}${v.articulos.length ? `
<h3>${t.articulos}</h3>
<p>${t.aviso}</p>
${lista(v.articulos.map((a) => articulo(a, l)))}` : ''}`, `recursos/videos/${id}-${deVideo(l)}.webp`);
  };
  const unicos = [...new Map(Object.values(datos).flatMap((v) => v.articulos).map((a) => [a.doi || a.url, a.leido])).values()];
  const c = { total: unicos.length }; for (const n of ['texto', 'resumen', 'referencia']) c[n] = unicos.filter((x) => x === n).length;
  const general = (l) => marco('', l, T[l].como, { es: 'Qué modelos de IA intervienen en los vídeos de la Escuela Bilateria, cómo se hacen paso a paso y las fuentes de cada uno.', ca: 'Quins models d’IA intervenen en els vídeos de l’Escuela Bilateria, com es fan pas a pas i les fonts de cadascun.' , gl: 'Que modelos de IA interveñen nos vídeos da Escuela Bilateria, como se fan paso a paso e as fontes de cada un.', eu: 'Zer AA eredu erabiltzen diren Escuela Bilateriako bideoetan, nola egiten diren urratsez urrats eta bakoitzaren iturriak.', en: 'Which AI models are involved in the videos of Escuela Bilateria, how they are made step by step, and the sources for each one.' }[l],
    `${PROCESO[l](RECUENTO[l](c))}
<ul class="fichas">
${enOrden.map((id) => `<li><img src="/recursos/videos/${id}-${deVideo(l)}.webp" width="720" height="720" alt=""><a href="/${ruta(id, l)}"${enSuLengua(l)}>${esc(nombre(id, l))}</a><span>${T[l].min(videos[id][deVideo(l)].segundos)}</span></li>`).join('\n')}
</ul>`, 'recursos/og.png');
  const escribir = (f, html) => { const u = new URL(f + 'index.html', RAIZ); if (!fs.existsSync(u) || fs.readFileSync(u, 'utf8') !== html) { fs.mkdirSync(new URL('.', u), { recursive: true }); fs.writeFileSync(u, html); } };
  // Lo que falta por traducir: un texto con castellano y sin alguno de los otros idiomas
  const mirar = (x, id) => { if (Array.isArray(x)) x.forEach((y) => mirar(y, id)); else if (x && typeof x === 'object') { if (typeof x.es === 'string') { for (const l of Object.keys(T)) if (!x[l]) console.warn(`Sin traducir (${l}) en la página del vídeo ${id}: ${x.es.slice(0, 60)}`); } else Object.values(x).forEach((y) => mirar(y, id)); } };
  for (const [id, v] of Object.entries(datos)) mirar(v, id);
  for (const id of Object.keys(videos)) if (!datos[id]) console.warn(`Vídeo sin su página: ${id} (datos/fuentes.json, ADR 39)`);
  for (const l of Object.keys(T)) { escribir(ruta('', l), general(l)); for (const id of Object.keys(datos)) escribir(ruta(id, l), deUno(id, l)); }
  return Object.keys(T).length * (Object.keys(datos).length + 1);
}
