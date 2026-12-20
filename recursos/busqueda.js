// SPDX-License-Identifier: AGPL-3.0-or-later
// Lo que sabe el buscador de las palabras (ADR 30): las que no dicen qué se busca, las que dicen lo mismo y las que tienen la misma
// raíz. Sin tildes y en minúsculas. Lo usan web.js, recursos/lector.js, herramientas/documentos.mjs y herramientas/busquedas.mjs, que mide
// si las búsquedas de prueba aciertan
(() => {
  const lista = (s) => s.trim().split(/\s+/);
  // Relleno: no cuentan si la búsqueda lleva algo más. Por idioma, porque lo que en uno es relleno en otro no lo es
  const RELLENO = Object.fromEntries(Object.entries({
    es: `a al algo algun alguna alguno algunos algunas alternativa ante aplicacion aplicaciones app apps aprender asi buscar busco como con conseguir cosa cosas crea crear cual cuales de del desde donde
      el ella en enseñar ensenar entre es esta este esto fabricar facil forma generar genera gratis gratuita gratuito hace hacer hago haz hay herramienta herramientas la las le les lo los mas me mi mis mejor montar necesito
      o online otra otro pagina para parecido pasar poder poner por preparar programa programas puedo que quiero recurso recursos se sea ser si sin sobre su sus tener tipo tu un una uno unas unos usar utilizar web y ya`,
    ca: `a al alguna algun alternativa amb aplicacio aplicacions app apps aprendre com crear crea de del dels des el els en entre es d l s per pels pel eina eines ensenyar fer faig gratis gratuit generar haver hi i la les mes millor mitjan necessito
      o on pagina passar posar preparar programa programes que quin quina recurs recursos se sense ser sobre tenir tipus un una unes uns usar vull web`,
    gl: `a ao as algun algunha alternativa aplicacion aplicacions app apps aprender como con crear da das de do dos e en entre ensinar facer fago ferramenta ferramentas gratis gratuito la mais mellor necesito no na nos nas o os ou
      onde paxina para pasar poñer poner por preparar programa programas que quero recurso recursos se sen ser sobre ter tipo un unha unhas uns usar web`,
    eu: `app apps aplikazio aplikazioa aplikazioak baliabide baliabideak bat batzuk behar da dira doako doan egin egiteko egitea eta edo erabili erraz gehiago hau hori ikasi irakasteko izan kontra modu nahi nire nola non online prestatu prestatzeko programa sortu
      sortzeko tresna tresnak web webgune zer`,
    en: `a about alternative an and any app application apps are at be best build by can create do easy find for free from generate get help how i in is it like make maker making my need of on online or prepare program resource resources
      site some teach that the to tool tools use want web website what with your`,
  }).map(([k, v]) => [k, new Set(lista(v))]));
  // Cada línea, palabras que aquí valen lo mismo, de los cinco idiomas juntos: las de búsqueda de las fichas están en castellano, y
  // así «sortejar alumnes» las encuentra. Solo lo que un docente usaría igual; lo que solo es del mismo tema, no
  const IGUALES = `
    alumno alumna alumnado estudiante alumne alumnat estudiant alumnos ikasle student students pupil pupils
    clase aula classe escuela escola eskola ikasgela gela classroom class school
    pareja parella bikote pair pairs partner
    simulacion simulador simular simulacio simulazio simulator simulation
    docente profesor profesora profesorado maestro maestra professor professorat docent mestre mestra profesorado irakasle teacher teachers
    equipo grupo grup equip agrupar agrupacion agrupament agrupamento talde group groups team teams
    examen test cuestionario prueba control examens questionari prova exame cuestionario proba azterketa froga galdetegi exam exams quiz quizzes
    pregunta question questions galdera preguntes
    sortear sorteo azar aleatorio random sorteig sortejar atzar aleatori zozketa zozketatu ausaz raffle draw picker
    elegir escoger seleccionar selector triar escollir elixir escoller aukeratu hautatu choose pick select
    unir une juntar combinar fusionar ajuntar xuntar batu elkartu merge combine join
    dividir divide separar partir trocear zatitu banatu split
    convertir convierte conversor transformar exportar converter converteix bihurtu bihurketa convert
    tapar tapa ocultar oculta anonimizar anonimizador censurar amagar agochar ezkutatu hide anonymize anonymise redact
    corregir corrige correccion corrector correctora corregeix correccio correxir zuzendu zuzenketa grade grading marking
    evaluar evaluacion evalua calificar calificacion avaluar avaluacio avaliar avaliacion ebaluatu ebaluazio assess assessment evaluate evaluation
    nota notas calificaciones qualificacions nota cualificacions kalifikazio grades marks
    votar votacion voto encuesta sondeo votacio enquesta enquisa sondaxe bozkatu bozketa inkesta vote voting poll polls survey
    cronometro temporizador cronometre temporitzador kronometro tenporizadore timer stopwatch countdown
    reloj rellotge reloxo erloju clock
    mecanografia teclear teclado mecanografiar teclat idazmakina teklatu typing keyboard
    transcribir transcribe transcripcion transcriure transcripcio transcribir transkribatu transkripzio transcription transcript
    subtitulo subtitol subtitulos azpititulu subtitle subtitles captions
    traducir traduce traductor traduccion traduir traduccio traducir itzuli itzulpen translate translator translation
    sentar asiento sitio mesa colocar seient taula cadira asento eserleku mahai seating seat seats desk desks
    practicar practica ejercicio exercici practicar exercicio ariketa exercise exercises practice
    juego jugar concurso trivial joc jugar concurs xogo xogar joko jolas jokatu game games play
    editar edita editor retocar editatu edit
    tilde acento acentuacion ortografia accent accents ortografia azentu ortografia spelling
    contar contador recuento comptar comptador kontatu zenbatu count counter
    leer lector lectura llegir lectura ler irakurri irakurketa read reader reading
    libro llibre liburu book books ebook ebooks epub
    palabra paraula mot hitz word words vocabulario vocabulary
    ecuacion equacio ekuazio equation equations
    funcion funcio funtzio function functions
    derivada derivadas deribatu derivative derivatives
    fraccion fraccions zatiki fraction fractions
    porcentaje percentatge porcentaxe ehuneko percentage percent
    probabilidad probabilitat probabilidade probabilitate probability
    estadistica estatistika statistics stats
    matematicas mates matematiques matematika maths math mathematics
    formula formulas formules formulak
    fisica physics fisika
    quimica chemistry kimika
    biologia biology
    genetica herencia genetics genetika heredity
    insecto insecte intsektu insect insects bug bugs bicho
    planeta planets planet
    celula cell cells cel·lula zelula
    mapa map maps mapes
    rubrica errubrika rubric rubrics
    horario horari ordutegi timetable schedule
    agenda cuaderno quadern caderno koaderno planner notebook
    asistencia faltas assistencia falta asistentzia attendance
    ruido soroll zarata noise
    semaforo semafor semaforoa
    pizarra pissarra encerado arbel whiteboard blackboard board
    muro tablon mural mur taulell taboleiro horma wall
    lluvia brainstorming pluja choiva
    idea ideas idees ideia ideiak
    imagen foto fotografia imatge imaxe irudi argazki image images photo photos picture pictures
    video videos bideo
    audio sonido grabacion soinu sound recording
    musica music musika
    pantalla screen pantaila
    movil telefono mobil mobils mugikor phone mobile smartphone
    ordenador ordinador computador ordenagailu computer
    diagrama esquema diagram diagrames esquemes eskema mindmap
    cronologia cronologico timeline kronologia
    linea linia liña lerro line
    ficha hoja fitxa ficha fitxa worksheet worksheets
    licencia llicencia licenza lizentzia license licence copyright
    privacidad proteccion privacitat privacidade pribatutasun privacy
    dato datos dades datu datuak data
    ley normativa legislacion lomloe llei lei lege legedi law regulation regulations
    curriculo curriculum curricular
    programacion programar programacio programatu coding
    infantil parvulario educacio-infantil haur kindergarten preschool
    primaria primary lehen
    secundaria eso bigarren secondary
    bachillerato batxillerat bacharelato batxilergo
    selectividad pau selectivitat evau ebau abau unibertsitaterako
    diversidad inclusion dua adaptacion inclusio diversitat inclusividade aniztasun inklusio udl
    accesibilidad accessibilitat accesibilidade irisgarritasun accessibility dislexia
    resumen resumir resum laburpen summary summarize
    color colores cor kolore colour colors colours
    meteo meteorologia clima eguraldi weather
    tiempo tempo temps denbora time
    receta recepta errezeta recipe
    pan pa ogi bread
    debate debatir debat eztabaida discussion
    opinion opinar opinio iritzi opinions valoracion valorar
    nube nuvol nube hodei cloud
    dado dados daus dau dadu dice
    ajedrez escacs xadrez xake chess
    puzle rompecabezas puzzle trencaclosques jigsaw
    cooperativo colaborativo cooperatiu col·laboratiu kooperatibo cooperative collaborative
    chatbot chatgpt gemini bot asistente assistent txatbot assistant
    ia inteligencia artificial intel·ligencia adimen artifiziala ai
    prompt instruccion instrucciones prompts
    fichero archivo documento fitxer document ficheiro arquivo fitxategi file files
    word docx libreoffice
    markdown md
    noticia noticias noticies albiste news periodico prensa
    articulo article artikulu
    estilo plantilla estil theme template
    compartir share partekatu
    enlace link vinculo enllac ligazon esteka url links
    estudiar estudio estudi ikasteko study studying
    concentracion concentrarse concentracio kontzentrazio focus
    escribir redactar escriure escribir idatzi write writing
    excursion itinerario sortida irteera trip route
    fauna animal animales animals animalia
    evolucion darwin evolucio eboluzio evolution
    experimento experiment esperimentu
    celebracion efemerides efemeride
  `.trim().split('\n').map(lista);
  // Palabras que, sin la terminación, se confundirían con otras («cuento» y «cuenta»)
  const APARTE = new Set(lista('cuento cuentos puerto puertos medio medios caso casos casa casas modo moda punto puntos punta ruta rutas rata plano planos plana planta plantas banco banca conte contes'));
  const FINALES = {
    romance: /(aciones|acions|acion|acio|iciones|icions|icion|icio|adores|adoras|adora|ador|ando|iendo|ados|adas|ado|ada|idos|idas|ido|ida|ares|ar|er|ir|as|os|es|a|o|e|s)$/,
    eu: /(etarako|etako|entzat|arekin|ekin|etan|aren|ean|en|an|ari|ak|ek|ko|a|k)$/,
    en: /(ings|ing|ers|er|ies|ed|es|s|e)$/,
  };
  // La raíz: la palabra sin la terminación, si quedan cuatro letras o más. «sorteo», «sortear» y «sorteos» dan lo mismo
  function raiz(p, lengua = 'es') {
    if (APARTE.has(p)) return /s$/.test(p) ? p.slice(0, -1) : p;
    const r = p.replace(FINALES[lengua] || FINALES.romance, '');
    return r.length >= 4 ? r : p;
  }
  // «Word» es el programa, salvo en inglés, que también es «palabra»
  const AJENA = (p, g, lengua) => p === 'word' && lengua !== 'en' && g.palabras.includes('palabra');
  // Las raíces de todo lo que vale lo mismo que una palabra, en el idioma en que se busca y en castellano, que es el de las fichas
  const grupos = IGUALES.map((g) => ({ palabras: g, raices: new Set(g.flatMap((p) => [p, raiz(p), raiz(p, 'eu'), raiz(p, 'en')])) }));
  const memoria = new Map();
  function iguales(p, lengua) {
    const k = lengua + ' ' + p;
    if (!memoria.has(k)) {
      const r = raiz(p, lengua), suyos = grupos.filter((g) => (g.raices.has(p) || g.raices.has(r)) && !AJENA(p, g, lengua));
      memoria.set(k, new Set(suyos.flatMap((g) => g.palabras.map((x) => raiz(x)))));
    }
    return memoria.get(k);
  }
  const sinRelleno = (palabras, lengua) => {
    const R = RELLENO[lengua] || RELLENO.es, utiles = palabras.filter((p) => !R.has(p) && (!/^\d$/.test(p)));
    return utiles.length ? utiles : palabras;
  };

  const trozos = (s) => s.split(/[^a-z0-9]+/).filter(Boolean);
  const empieza = (s, p) => new RegExp('(^|[^a-z0-9])' + p.replace(/[^a-z0-9]/g, '.')).test(s);
  // Lo que dice una ficha: { nombre, cerca, buscar }, ya sin tildes. Las raíces se guardan para no repetirlas con cada letra
  const raices = new Map();
  const deTexto = (s) => { let v = raices.get(s); if (!v) raices.set(s, v = new Set(trozos(s).map((x) => raiz(x)))); return v; };
  // Una palabra de una o dos letras tiene que empezar palabra: «ia» está dentro de «historia» y de «biología».
  // Cuánto vale una palabra en una ficha: más si está tal cual, algo menos si comparte raíz y menos si es otra que dice lo mismo;
  // y más en el nombre que en la frase, y en la frase que en el resto
  function valor(f, p, lengua) {
    let v = !(p.length > 2 ? f.buscar.includes(p) : empieza(f.buscar, p)) ? 0 : f.nombre.startsWith(p) ? 5 : empieza(f.nombre, p) ? 4 : empieza(f.cerca, p) ? 3 : 1;
    const r = raiz(p, lengua), otras = iguales(p, lengua);
    for (const [s, n] of [[f.nombre, 4], [f.cerca, 3], [f.buscar, 1]]) {
      const suyas = deTexto(s);
      if (v < n * 0.8 && suyas.has(r)) v = n * 0.8;
      if (v < n * 0.6) for (const x of otras) if (suyas.has(x)) { v = n * 0.6; break; }
    }
    return v;
  }
  // Las fichas que responden a las palabras y, si no hay ninguna, las que más se acercan: al menos la mitad de lo buscado, contando
  // más las palabras que están en pocas fichas, porque son las que dicen qué se busca
  function ordenar(fichas, palabras, lengua = 'es', cuantas = 6) {
    const utiles = sinRelleno([...new Set(palabras.flatMap(trozos))], lengua);
    if (!utiles.length) return { justas: [], parecidas: [] };
    const tabla = fichas.map((f) => utiles.map((p) => valor(f, p, lengua)));
    const peso = utiles.map((_, i) => Math.log(fichas.length / (1 + tabla.filter((v) => v[i]).length)) + 0.2), total = peso.reduce((a, b) => a + b, 0);
    const puntos = (v) => v.reduce((s, x, i) => s + x * peso[i], 0), parte = (v) => v.reduce((s, x, i) => s + (x ? peso[i] : 0), 0) / total;
    const orden = (filtro) => fichas.map((f, i) => [puntos(tabla[i]), f, tabla[i]]).filter((x) => filtro(x[2])).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
    const justas = orden((v) => v.every(Boolean));
    return { justas, parecidas: justas.length ? [] : orden((v) => v.some(Boolean) && parte(v) >= 0.4).slice(0, cuantas) };
  }
  // Los documentos (ADR 32): una página de un PDF, como la compara el buscador, y de qué letra del original sale cada una, para
  // resaltarla. Une las palabras partidas al final del renglón y repone «fi» y «fl» donde el PDF los lleva en una letra sin nombre
  const LIGADA = /[\uE000-\uF8FF]/, MINUSCULA = /\p{Ll}/u;
  const ligada = (s, i) => (LIGADA.test(s[i]) && MINUSCULA.test(s[i + 1] || '') ? (s[i - 1] === 'e' && s[i + 1] === 'e' ? 'fl' : 'fi') : '');
  function plano(s) {
    let t = ' '; const de = [0];
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '\u00ad') continue;
      if (s[i] === '-' && s[i + 1] === '\n' && MINUSCULA.test(s[i + 2] || '')) { i++; continue; }
      for (const c of ligada(s, i) || s[i].normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()) {
        const x = /[a-z0-9]/.test(c) ? c : ' ';
        if (x !== ' ' || !t.endsWith(' ')) { t += x; de.push(i); }
      }
    }
    if (!t.endsWith(' ')) { t += ' '; de.push(s.length); }
    return { t, de };
  }
  // El texto de una página (los trozos que da pdf.js) de corrido, y dónde empieza cada trozo en él
  function corrido(items) {
    let s = '', y = null, fin = 0; const trozos = []; // «fin»: dónde acaba el trozo anterior, por si el siguiente salta de sitio en el mismo renglón
    for (const i of items) {
      if (i.str) { const suya = i.transform[5], alto = Math.hypot(i.transform[2], i.transform[3]) || 1; if (s && !/\s$/.test(s) && y !== null && (Math.abs(suya - y) > alto * .8 || i.transform[4] < fin - alto * 2 || i.transform[4] > fin + alto)) s += '\n'; trozos.push({ i, desde: s.length }); if (i.str.trim()) { y = suya; fin = i.transform[4] + i.width; } }
      s += (i.str || '') + (i.hasEOL ? '\n' : '');
    }
    return { s, trozos };
  }
  // El mismo texto para leerlo: lo que se guarda de cada página
  const legible = (s) => [...s].map((c, i, a) => ligada(a, i) || c).join('').replace(/\u00ad/g, '').replace(/-\n(?=\p{Ll})/gu, '').replace(/[\uE000-\uF8FF\uFFFD\x00-\x1f]+/g, ' ').replace(/\.{4,}/g, ' … ').replace(/\s+/g, ' ').trim();
  // Dónde está lo buscado en una página: [desde, hasta] de cada vez. Tiene que estar todo: las palabras, al menos como principio
  // de otra, y las frases, tal cual. Si falta algo, nada
  const buscada = (p) => new RegExp('(?<= )' + p.replace(/[^a-z0-9]/g, '.'), 'g');
  function donde(t, { frases, palabras }) {
    const r = [];
    for (const f of frases) { let i = t.indexOf(f), n = 0; for (; i >= 0; i = t.indexOf(f, i + 1)) { r.push([i + 1, i + f.length - 1]); n++; } if (!n) return []; }
    for (const p of palabras) { let n = 0; for (const m of t.matchAll(buscada(p))) { r.push([m.index, m.index + m[0].length]); n++; } if (!n) return []; }
    return r.sort((a, b) => a[0] - b[0]);
  }
  window.BUSQUEDA = { ordenar, raiz, iguales, sinRelleno, plano, corrido, legible, donde };
})();
