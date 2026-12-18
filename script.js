function abrirJuego(idJuego) {
    const menu = document.getElementById('menu-tarjetas');
    if (menu) menu.style.display = 'none';

    const juegos = document.querySelectorAll('.zona-juego');
    juegos.forEach(juego => {
        juego.style.display = 'none';
    });

    const destino = document.getElementById(idJuego);
    if (destino) destino.style.display = 'block';

    if (idJuego === 'juego-regiones') {
        iniciarSopaDepartamentos();
    } else if (idJuego === 'juego-mapa') {
        iniciarJuegoMapa();
    } else if (idJuego === 'juego-sombras') {
        iniciarJuegoSombras();
    }
}

function volverAlMenu() {
    const juegos = document.querySelectorAll('.zona-juego');
    juegos.forEach(juego => {
        juego.style.display = 'none';
    });

    const menu = document.getElementById('menu-tarjetas');
    if (menu) menu.style.display = 'block';
}

/* ==========================================
   JUEGO 1: SOPA DE LETRAS (DEPARTAMENTOS)
   ========================================== */
const TODOS_LOS_DEPARTAMENTOS = [
    'AMAZONAS', 'ANTIOQUIA', 'ARAUCA', 'ATLANTICO', 'BOLIVAR', 'BOYACA',
    'CALDAS', 'CAQUETA', 'CASANARE', 'CAUCA', 'CESAR', 'CHOCO',
    'CORDOBA', 'CUNDINAMARCA', 'GUAINIA', 'GUAVIARE', 'HUILA', 'GUAJIRA',
    'MAGDALENA', 'META', 'NARINO', 'NORTE DE SANTANDER', 'PUTUMAYO', 'QUINDIO',
    'RISARALDA', 'SAN ANDRES', 'SANTANDER', 'SUCRE', 'TOLIMA', 'VALLE DEL CAUCA',
    'VAUPES', 'VICHADA'
];

const CANTIDAD_POR_RONDA = 6;
const TAMANO = 12;

let departamentosRonda = [];
let cuadricula = [];
let encontradas = [];
let seleccionando = false;
let celdaInicio = null;
let celdasActuales = [];
let eventosTactilesRegistrados = false;

function obtenerDepartamentosAleatorios(lista, cantidad) {
    const aptos = lista.filter(dep => dep.replace(/\s+/g, '').length <= TAMANO);
    const copia = [...aptos];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia.slice(0, cantidad);
}

function iniciarSopaDepartamentos() {
    cuadricula = Array.from({ length: TAMANO }, () => Array(TAMANO).fill(''));
    encontradas = [];
    seleccionando = false;
    celdaInicio = null;
    celdasActuales = [];
    const ganador = document.getElementById('mensaje-ganador');
    if (ganador) ganador.style.display = 'none';

    departamentosRonda = obtenerDepartamentosAleatorios(TODOS_LOS_DEPARTAMENTOS, CANTIDAD_POR_RONDA);

    departamentosRonda.forEach(palabra => {
        colocarPalabra(palabra.replace(/\s+/g, ''));
    });

    const abecedario = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
    for (let f = 0; f < TAMANO; f++) {
        for (let c = 0; c < TAMANO; c++) {
            if (cuadricula[f][c] === '') {
                cuadricula[f][c] = abecedario[Math.floor(Math.random() * abecedario.length)];
            }
        }
    }

    dibujarTablero();
    dibujarListaPalabras();
}

function colocarPalabra(palabra) {
    let colocada = false;
    let intentos = 0;

    while (!colocada && intentos < 250) {
        intentos++;
        const horizontal = Math.random() < 0.5;
        const fila = horizontal
            ? Math.floor(Math.random() * TAMANO)
            : Math.floor(Math.random() * (TAMANO - palabra.length + 1));
        const col = horizontal
            ? Math.floor(Math.random() * (TAMANO - palabra.length + 1))
            : Math.floor(Math.random() * TAMANO);

        let cabe = true;
        for (let i = 0; i < palabra.length; i++) {
            const f = horizontal ? fila : fila + i;
            const c = horizontal ? col + i : col;
            if (cuadricula[f][c] !== '' && cuadricula[f][c] !== palabra[i]) {
                cabe = false;
                break;
            }
        }

        if (cabe) {
            for (let i = 0; i < palabra.length; i++) {
                const f = horizontal ? fila : fila + i;
                const c = horizontal ? col + i : col;
                cuadricula[f][c] = palabra[i];
            }
            colocada = true;
        }
    }
}

function dibujarTablero() {
    const tablero = document.getElementById('tablero-sopa');
    if (!tablero) return;
    tablero.innerHTML = '';

    for (let f = 0; f < TAMANO; f++) {
        for (let c = 0; c < TAMANO; c++) {
            const celda = document.createElement('div');
            celda.className = 'celda-letra';
            celda.textContent = cuadricula[f][c];
            celda.dataset.fila = f;
            celda.dataset.col = c;

            celda.addEventListener('pointerdown', evento => {
                evento.preventDefault();
                iniciarSeleccion(f, c);
            });

            tablero.appendChild(celda);
        }
    }

    if (!eventosTactilesRegistrados) {
        eventosTactilesRegistrados = true;

        document.addEventListener('pointermove', evento => {
            if (!seleccionando) return;
            const elemento = document.elementFromPoint(evento.clientX, evento.clientY);
            if (elemento && elemento.classList.contains('celda-letra')) {
                actualizarSeleccion(Number(elemento.dataset.fila), Number(elemento.dataset.col));
            }
        });

        document.addEventListener('pointerup', finalizarSeleccion);
    }
}

function dibujarListaPalabras() {
    const lista = document.getElementById('lista-departamentos');
    if (!lista) return;
    lista.innerHTML = '';

    departamentosRonda.forEach(dep => {
        const clave = dep.replace(/\s+/g, '');
        const li = document.createElement('li');
        li.textContent = dep;
        li.id = 'palabra-' + clave;
        lista.appendChild(li);
    });
}

function iniciarSeleccion(f, c) {
    seleccionando = true;
    celdaInicio = { f, c };
    actualizarSeleccion(f, c);
}

function actualizarSeleccion(fFin, cFin) {
    if (!seleccionando || !celdaInicio) return;

    document.querySelectorAll('.celda-letra.seleccionada').forEach(el => {
        el.classList.remove('seleccionada');
    });
    celdasActuales = [];

    const fIni = celdaInicio.f;
    const cIni = celdaInicio.c;

    if (fIni === fFin) {
        const minC = Math.min(cIni, cFin);
        const maxC = Math.max(cIni, cFin);
        for (let c = minC; c <= maxC; c++) {
            marcarCelda(fIni, c);
        }
    } else if (cIni === cFin) {
        const minF = Math.min(fIni, fFin);
        const maxF = Math.max(fIni, fFin);
        for (let f = minF; f <= maxF; f++) {
            marcarCelda(f, cIni);
        }
    }
}

function marcarCelda(f, c) {
    const el = document.querySelector(`.celda-letra[data-fila="${f}"][data-col="${c}"]`);
    if (el) {
        el.classList.add('seleccionada');
        celdasActuales.push(el);
    }
}

function finalizarSeleccion() {
    if (!seleccionando) return;
    seleccionando = false;

    const palabraFormada = celdasActuales.map(el => el.textContent).join('');
    const palabraInvertida = palabraFormada.split('').reverse().join('');

    const coincidencia = departamentosRonda.find(dep => {
        const clave = dep.replace(/\s+/g, '');
        return (clave === palabraFormada || clave === palabraInvertida) && !encontradas.includes(clave);
    });

    if (coincidencia) {
        const clave = coincidencia.replace(/\s+/g, '');
        encontradas.push(clave);
        celdasActuales.forEach(el => {
            el.classList.remove('seleccionada');
            el.classList.add('encontrada');
        });

        const itemLista = document.getElementById('palabra-' + clave);
        if (itemLista) itemLista.classList.add('tachada');

        if (encontradas.length === departamentosRonda.length) {
            const ganador = document.getElementById('mensaje-ganador');
            if (ganador) ganador.style.display = 'block';
            marcarJuegoCompletado('sopa');
        }
    } else {
        celdasActuales.forEach(el => el.classList.remove('seleccionada'));
    }

    celdasActuales = [];
    celdaInicio = null;
}

/* ==========================================
   JUEGO 2: MAPA INTERACTIVO (6 PREGUNTAS)
   ========================================== */
const CANTIDAD_PREGUNTAS_MAPA = 6;

const mapaZonasPuntos = [
    { id: "cartagena",  x: 33, y: 20 },
    { id: "sierra",  x: 50, y: 30 },
    { id: "flamenco",  x: 60, y: 32 },
    { id: "venezuela", x: 79, y: 39 },
    { id: "medellin",  x: 42, y: 56 },
    { id: "arepa",  x: 57, y: 45 },
    { id: "palma",  x: 48, y: 56 },
    { id: "ballenas",  x: 22, y: 53 },
    { id: "tambor", x: 51, y: 72 },
    { id: "tortuga", x: 62, y: 65 },
    { id: "bandera",  x: 86, y: 82 },
    { id: "ecuador",  x: 26, y: 82 },
    { id: "brasil", x: 71, y: 82 },
    { id: "peru",  x: 44, y: 89 }

];

const mapaPreguntasLista = [
    {
        pregunta: "¿Ciudad del mar Caribe famosa por sus murallas y su gran castillo de piedra?",
        ayuda: "Toca el punto 🏰 arriba a la izquierda, junto al Mar Caribe.",
        correctaId: "cartagena",
        respuestaTexto: "Cartagena",
        candidatos: ["cartagena", "medellin", "arepa"]
    },
    {
        pregunta: "¿Uno de los países que comparte frontera con Colombia?",
        ayuda: "Toca cualquiera de los países vecinos en el mapa: EC (Ecuador), VE (Venezuela), BR (Brasil) o PE (Perú).",
        correctasIds: ["venezuela", "brasil", "peru", "ecuador"],
        respuestaTexto: "Venezuela, Brasil, Perú o Ecuador",
        candidatos: ["venezuela", "brasil", "peru", "ecuador"]
    },
    {
        pregunta: "¿Qué árbol gigante de la región Andina es el árbol nacional de Colombia y crece muy alto en el Valle de Cocora?",
        ayuda: "Toca el punto 🌴 en el centro del mapa (Valle de Cocora).",
        correctaId: "palma",
        respuestaTexto: "La palma de cera del Quindío",
        candidatos: ["palma", "flamenco", "ballenas"]
    },
    {
        pregunta: "¿Qué ciudad de Antioquia es famosa por su Feria de las Flores y por las silletas cargadas de flores?",
        ayuda: "Toca el punto 💐 en la zona de Medellín y las flores.",
        correctaId: "medellin",
        respuestaTexto: "Medellín",
        candidatos: ["medellin", "cartagena", "tambor"]
    },
    {
        pregunta: "¿Qué animales gigantes del océano viajan cada año a las aguas tibias del Pacífico colombiano para tener a sus crías?",
        ayuda: "Toca el punto 🐋 en el Océano Pacífico, a la izquierda del mapa.",
        correctaId: "ballenas",
        respuestaTexto: "Las ballenas jorobadas",
        candidatos: ["ballenas", "tortuga", "flamenco"]
    },
    {
        pregunta: "¿Qué sierra nevada del Caribe tiene picos cubiertos de nieve muy cerca del mar?",
        ayuda: "Toca el punto 🏔️ arriba cerca del Mar Caribe.",
        correctaId: "sierra",
        respuestaTexto: "La Sierra Nevada de Santa Marta",
        candidatos: ["sierra", "cartagena", "arepa"]
    },
    {
        pregunta: "¿Cuál es la bandera de Colombia?",
        ayuda: "Toca el punto CO en la parte inferior derecha del mapa.",
        correctaId: "bandera",
        respuestaTexto: "La bandera de Colombia",
        candidatos: ["bandera", "venezuela", "medellin"]
    },
    {
        pregunta: "¿Qué animal grande y de caparazón duro camina despacio y vive en ríos y playas de Colombia?",
        ayuda: "Toca el punto 🐢 donde está la tortuga.",
        correctaId: "tortuga",
        respuestaTexto: "La tortuga",
        candidatos: ["tortuga", "ballenas", "flamenco"]
    },
    {
        pregunta: "¿Qué instrumento redondo se golpea con las manos para marcar el ritmo en la música de la costa?",
        ayuda: "Toca el punto 🥁 donde está el tambor.",
        correctaId: "tambor",
        respuestaTexto: "El tambor",
        candidatos: ["tambor", "arepa", "tortuga"]
    },
    {
        pregunta: "¿Cuál de estos instrumentos musicales se toca golpeando con las manos o baquetas para marcar el ritmo (y no es de cuerdas ni de fuelle)?",
        ayuda: "Compara las formas: hay instrumentos de cuerdas (🎸), de fuelle (🪗) o de sacudir (🪇/🪵). Busca el de percusión 🥁.",
        correctaId: "tambor",
        respuestaTexto: "El tambor",
        candidatos: ["tambor", "marimba", "acordeon", "tiple", "maracas"]
    
    },
    {
        pregunta: "¿Qué animalito de cuello largo y color rosado vive en grupo cerca del mar en La Guajira?",
        ayuda: "Toca el punto 🦩 arriba a la derecha cerca de la costa.",
        correctaId: "flamenco",
        respuestaTexto: "El flamenco",
        candidatos: ["flamenco", "sierra", "tortuga"]
    }
];

const mapaJuegoEstado = {
    rondaPreguntas: [],
    zonasRondaIds: [],
    indice: 0,
    estrellas: 0,
    acertadas: []
};

function obtenerPreguntasMapaAleatorias(lista, cantidad) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia.slice(0, Math.min(cantidad, copia.length));
}

function obtenerZonasDeRonda(preguntasRonda) {
    const ids = new Set();
    preguntasRonda.forEach(item => {
        if (item.correctaId) ids.add(item.correctaId);
        if (Array.isArray(item.correctasIds)) {
            item.correctasIds.forEach(id => ids.add(id));
        }
    });
    return Array.from(ids);
}

function esZonaCorrecta(item, zonaId) {
    if (Array.isArray(item.correctasIds)) {
        return item.correctasIds.includes(zonaId);
    }
    return zonaId === item.correctaId;
}

function iniciarJuegoMapa() {
    mapaJuegoEstado.rondaPreguntas = obtenerPreguntasMapaAleatorias(
        mapaPreguntasLista,
        CANTIDAD_PREGUNTAS_MAPA
    );
    mapaJuegoEstado.zonasRondaIds = obtenerZonasDeRonda(mapaJuegoEstado.rondaPreguntas);
    mapaJuegoEstado.indice = 0;
    mapaJuegoEstado.estrellas = 0;
    mapaJuegoEstado.acertadas = [];

    const finalEl = document.getElementById("final-mapa");
    if (finalEl) finalEl.style.display = "none";

    pintarSelectorPreguntasMapa();
    pintarPreguntaMapa();
}

function pintarSelectorPreguntasMapa() {
    const selector = document.getElementById("selector-preguntas-mapa");
    if (!selector) return;
    selector.innerHTML = "";

    mapaJuegoEstado.rondaPreguntas.forEach((_, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-num-pregunta";
        btn.textContent = idx + 1;

        if (idx === mapaJuegoEstado.indice) btn.classList.add("activa");
        if (mapaJuegoEstado.acertadas.includes(idx)) btn.classList.add("resuelta");

        btn.addEventListener("click", () => {
            mapaJuegoEstado.indice = idx;
            pintarSelectorPreguntasMapa();
            pintarPreguntaMapa();
        });

        selector.appendChild(btn);
    });
}

function pintarPreguntaMapa() {
    const listaRonda = mapaJuegoEstado.rondaPreguntas;
    const total = listaRonda.length;
    const item = listaRonda[mapaJuegoEstado.indice];
    const h3Pregunta =
        document.getElementById("preguntamapa-texto") ||
        document.getElementById("pregunta-mapa-texto") ||
        document.querySelector("#juego-mapa .tarjeta-pregunta-mapa h3");
    const progresoEl = document.getElementById("progreso-mapa");
    const ayudaEl = document.getElementById("ayuda-mapa-texto");
    const mensajeEl = document.getElementById("mensaje-mapa");
    const btnAnterior = document.getElementById("btn-anterior-mapa");
    const btnSiguiente = document.getElementById("btn-siguiente-mapa");

    if (!item || !h3Pregunta) return;

    const yaResuelta = mapaJuegoEstado.acertadas.includes(mapaJuegoEstado.indice);

    if (progresoEl) {
        progresoEl.textContent = `Pregunta ${mapaJuegoEstado.indice + 1} de ${total} | ⭐ ${mapaJuegoEstado.estrellas}`;
    }

    h3Pregunta.textContent = item.pregunta;

    if (ayudaEl) {
        ayudaEl.style.display = "none";
        ayudaEl.textContent = "💡 " + item.ayuda;
    }

    if (mensajeEl) {
        mensajeEl.style.color = "#1b5e20";
        mensajeEl.textContent = yaResuelta
            ? `¡Ya respondiste! Es ${item.respuestaTexto}.`
            : "Toca el punto correcto directamente sobre el mapa.";
    }

    if (btnAnterior) btnAnterior.disabled = mapaJuegoEstado.indice === 0;
    if (btnSiguiente) {
        btnSiguiente.textContent = mapaJuegoEstado.indice < total - 1 ? "Siguiente →" : "Finalizar 🏆";
    }

    renderizarPuntosEnMapa(item, yaResuelta);
}

function renderizarPuntosEnMapa(item, yaResuelta) {
    const capa = document.getElementById("puntos-mapa-interactivo");
    if (!capa) return;
    capa.innerHTML = "";

    const idsPermitidos = new Set([
        ...mapaJuegoEstado.zonasRondaIds,
        ...(Array.isArray(item.candidatos) ? item.candidatos : [])
    ]);
    const zonasVisibles = mapaZonasPuntos.filter(z => mapaJuegoEstado.zonasRondaIds.includes(z.id));
    zonasVisibles.forEach(zona => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "punto-mapa-btn";
        btn.style.left = `${zona.x}%`;
        btn.style.top = `${zona.y}%`;
        btn.dataset.zonaId = zona.id;
        btn.textContent = zona.label;
        btn.setAttribute("aria-label", "Seleccionar zona en el mapa");

        if (yaResuelta && esZonaCorrecta(item, zona.id)) {
            btn.classList.add("acierto-mapa");
        }
        btn.disabled = yaResuelta;

        btn.addEventListener("click", () => seleccionarZonaEnMapa(zona.id, btn, item));
        capa.appendChild(btn);
    });
}

function mostrarAyudaMapa() {
    const ayudaEl = document.getElementById("ayuda-mapa-texto");
    const item = mapaJuegoEstado.rondaPreguntas[mapaJuegoEstado.indice];
    if (ayudaEl) {
        ayudaEl.style.display = "block";
    }
    if (item) {
        const idsPista = Array.isArray(item.correctasIds) ? item.correctasIds : [item.correctaId];
        idsPista.forEach(id => {
            const btnCorrecto = document.querySelector(`.punto-mapa-btn[data-zona-id="${id}"]`);
            if (btnCorrecto) {
                btnCorrecto.classList.add("pista-activa");
            }
        });
    }
}

function seleccionarZonaEnMapa(zonaId, boton, item) {
    const idx = mapaJuegoEstado.indice;
    if (mapaJuegoEstado.acertadas.includes(idx)) return;

    const mensajeEl = document.getElementById("mensaje-mapa");
    const progresoEl = document.getElementById("progreso-mapa");
    const total = mapaJuegoEstado.rondaPreguntas.length;

    if (esZonaCorrecta(item, zonaId)) {
        mapaJuegoEstado.acertadas.push(idx);
        mapaJuegoEstado.estrellas++;

        document.querySelectorAll(".punto-mapa-btn").forEach(b => {
            b.classList.remove("pista-activa");
            b.disabled = true;
        });
        boton.classList.add("acierto-mapa");

        const esPreguntaFrontera = Array.isArray(item.correctasIds) && item.correctasIds.length > 0;
        const nombrePais = {
            venezuela: "Venezuela",
            brasil: "Brasil",
            peru: "Perú",
            ecuador: "Ecuador"
        }[zonaId];

        if (progresoEl) {
            progresoEl.textContent = `Pregunta ${idx + 1} de ${total} | ⭐ ${mapaJuegoEstado.estrellas}`;
        }
        if (mensajeEl) {
            mensajeEl.style.color = "#1b5e20";
            mensajeEl.textContent = esPreguntaFrontera && nombrePais
                ? `¡Muy bien! ${nombrePais} comparte frontera con Colombia.`
                : `¡Muy bien! Es ${item.respuestaTexto}.`;
        }
        pintarSelectorPreguntasMapa();
    } else {
        boton.classList.add("error-mapa");
        boton.disabled = true;
        if (mensajeEl) {
            mensajeEl.style.color = "#c62828";
            mensajeEl.textContent = "¡Ese no es! Mira el mapa o toca «Pista para orientarte».";
        }
    }
}

function anteriorPreguntaMapa() {
    if (mapaJuegoEstado.indice > 0) {
        mapaJuegoEstado.indice--;
        pintarSelectorPreguntasMapa();
        pintarPreguntaMapa();
    }
}

function siguientePreguntaMapa() {
    const total = mapaJuegoEstado.rondaPreguntas.length;
    if (mapaJuegoEstado.indice < total - 1) {
        mapaJuegoEstado.indice++;
        pintarSelectorPreguntasMapa();
        pintarPreguntaMapa();
    } else {
        const finalEl = document.getElementById("final-mapa");
        if (finalEl) {
            finalEl.style.display = "block";
            finalEl.innerHTML = `🗺️ ¡Excelente trabajo! Hoy aprendiste algo nuevo sobre la geografía y cultura de Colombia (${mapaJuegoEstado.estrellas} ⭐). ¡Qué orgullo conocer nuestro país!`;
        }
        marcarJuegoCompletado('mapa');
    }
}

/* ==========================================
   JUEGO 3: SOMBRAS DE COLOMBIA (6 POR RONDA)
   ========================================== */
const CANTIDAD_SOMBRAS_POR_RONDA = 6;

const sombrasBancoPreguntas = [
    // Música, fiestas y tradiciones
    {
        categoria: "Música, fiestas y tradiciones",
        pregunta: "¿Qué sombrero típico de Colombia está hecho de caña flecha y es famoso en todo el mundo?",
        respuesta: "El sombrero vueltiao.",
        imagen: "imagenes/sombras/sombrero-vueltiao.jpg"
    },
    {
        categoria: "Música, fiestas y tradiciones",
        pregunta: "¿Qué ciudad colombiana es conocida como la «capital mundial de la salsa»?",
        respuesta: "Cali.",
        imagen: "imagenes/sombras/cali.jpg"
    },
    {
        categoria: "Música, fiestas y tradiciones",
        pregunta: "¿En qué ciudad se celebra uno de los carnavales más alegres del país con personajes como Joselito Carnaval y Marimonda?",
        respuesta: "En Barranquilla.",
        imagen: "imagenes/sombras/carnaval.jpg"
    },
    {
        categoria: "Música, fiestas y tradiciones",
        pregunta: "¿Qué ritmo musical nació en la Costa Caribe y suele tocarse con acordeón, caja y guacharaca?",
        respuesta: "El vallenato.",
        imagen: "imagenes/sombras/vallenato.jpg"
    },

    // Comida típica y curiosidades
    {
        categoria: "Comida típica y curiosidades",
        pregunta: "¿Qué insecto tostado y crujiente es un pasaboca tradicional en Santander?",
        respuesta: "La hormiga culona.",
        imagen: "imagenes/sombras/hormiga-culona.jpg"
    },
    {
        categoria: "Comida típica y curiosidades",
        pregunta: "¿Qué plato tradicional de Bogotá lleva diferentes tipos de papa y una hierba especial llamada guascas?",
        respuesta: "El ajiaco.",
        imagen: "imagenes/sombras/ajiaco.jpg"
    },
    {
        categoria: "Comida típica y curiosidades",
        pregunta: "¿Qué bebida colombiana famosa en todo el mundo crece en montañas como las del Eje Cafetero?",
        respuesta: "El café.",
        imagen: "imagenes/sombras/cafe.jpg"
    },

    // Naturaleza, lugares y personajes
    {
        categoria: "Naturaleza, lugares y personajes",
        pregunta: "¿Qué escritor colombiano ganó el Premio Nobel de Literatura y escribió Cien años de soledad?",
        respuesta: "Gabriel García Márquez.",
        imagen: "imagenes/sombras/garcia-marquez.jpg"
    },
    {
        categoria: "Naturaleza, lugares y personajes",
        pregunta: "¿Qué artista colombiano es famoso por pintar y esculpir figuras de personas y animales muy gorditos o con gran volumen?",
        respuesta: "Fernando Botero.",
        imagen: "imagenes/sombras/botero.jpg"
    },
    {
        categoria: "Naturaleza, lugares y personajes",
        pregunta: "¿Qué pueblo en el Caribe colombiano es reconocido como el primer pueblo libre de América?",
        respuesta: "San Basilio de Palenque.",
        imagen: "imagenes/sombras/palenque.jpg"
    },
    {
        categoria: "Naturaleza, lugares y personajes",
        pregunta: "¿Qué delfín de agua dulce vive en los ríos de la Amazonía y tiene un color rosado muy especial?",
        respuesta: "El delfín rosado (o bufeo).",
        imagen: "imagenes/sombras/delfin-rosado.jpg"
    },
    {
        categoria: "Naturaleza, lugares y personajes",
        pregunta: "¿Cuál es el río más caudaloso del mundo que pasa por el extremo sur de Colombia, junto a Leticia?",
        respuesta: "El río Amazonas.",
        imagen: "imagenes/sombras/amazonas.jpg"
    },
    {
        categoria: "Naturaleza, lugares y personajes",
        pregunta: "¿Qué roedor gigante, tranquilo y buen nadador vive cerca de los ríos y caños de los Llanos?",
        respuesta: "El chigüiro.",
        imagen: "imagenes/sombras/chiguiro.jpg"
    },
    {
        categoria: "Naturaleza, lugares y personajes",
        pregunta: "¿Cómo se llama el baile rápido y zapateado típico de los Llanos Orientales?",
        respuesta: "El joropo.",
        imagen: "imagenes/sombras/joropo.jpg"
    },
    {
        categoria: "Naturaleza, lugares y personajes",
        pregunta: "¿Qué flor acuática gigante del Amazonas tiene hojas redondas tan grandes que parecen bandejas flotando en el agua?",
        respuesta: "La victoria regia (o victoria amazónica).",
        imagen: "imagenes/sombras/victoria-regia.jpg"
    },
    {
        categoria: "Naturaleza, lugares y personajes",
        pregunta: "¿Cuál es el ave nacional de Colombia que simboliza la libertad y planea sobre la cordillera de los Andes?",
        respuesta: "El cóndor de los Andes.",
        imagen: "imagenes/sombras/condor.jpg"
    },
    {
        categoria: "Naturaleza, lugares y personajes",
        pregunta: "¿Cuál es la flor nacional de Colombia, también conocida popularmente como «flor de mayo»?",
        respuesta: "La orquídea Cattleya trianae.",
        imagen: "imagenes/sombras/orquidea.jpg"
    }
];

const sombrasEstado = {
    ronda: [],
    indice: 0,
    descubiertas: []
};

function obtenerRondaSombras(lista, cantidad) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia.slice(0, Math.min(cantidad, copia.length));
}

function iniciarJuegoSombras() {
    sombrasEstado.ronda = obtenerRondaSombras(sombrasBancoPreguntas, CANTIDAD_SOMBRAS_POR_RONDA);
    sombrasEstado.indice = 0;
    sombrasEstado.descubiertas = [];

    const finalEl = document.getElementById("final-sombras");
    if (finalEl) finalEl.style.display = "none";

    pintarSelectorSombras();
    pintarPreguntaSombra();
}

function pintarSelectorSombras() {
    const selector = document.getElementById("selector-sombras");
    if (!selector) return;
    selector.innerHTML = "";

    sombrasEstado.ronda.forEach((_, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-num-pregunta";
        btn.textContent = idx + 1;

        if (idx === sombrasEstado.indice) btn.classList.add("activa");
        if (sombrasEstado.descubiertas.includes(idx)) btn.classList.add("resuelta");

        btn.addEventListener("click", () => {
            sombrasEstado.indice = idx;
            pintarSelectorSombras();
            pintarPreguntaSombra();
        });

        selector.appendChild(btn);
    });
}

function renderizarImagenSombra(item) {
    if (item.imagen) {
        const fallback = item.icono
            ? `<span style="font-size: 5.5rem; line-height: 1;">${item.icono}</span>`
            : "";
        return `
            <img
                src="${item.imagen}"
                alt="${item.respuesta}"
                onerror="this.outerHTML=${JSON.stringify(fallback)}"
            >
        `;
    }
    return `<span style="font-size: 5.5rem; line-height: 1;">${item.icono || ""}</span>`;
}

function pintarPreguntaSombra() {
    const total = sombrasEstado.ronda.length;
    const item = sombrasEstado.ronda[sombrasEstado.indice];
    if (!item) return;

    const yaDescubierta = sombrasEstado.descubiertas.includes(sombrasEstado.indice);
    const progresoEl = document.getElementById("progreso-sombras");
    const categoriaEl = document.getElementById("categoria-sombra");
    const preguntaEl = document.getElementById("pregunta-sombra-texto");
    const siluetaEl = document.getElementById("contenedor-silueta-sombra");
    const botonEl = document.getElementById("zona-sombra-btn");
    const mensajeEl = document.getElementById("mensaje-sombra");
    const btnAnt = document.getElementById("btn-anterior-sombra");
    const btnSig = document.getElementById("btn-siguiente-sombra");

    if (progresoEl) {
        progresoEl.textContent = `Pregunta ${sombrasEstado.indice + 1} de ${total} | ✨ ${sombrasEstado.descubiertas.length} descubiertas`;
    }
    if (categoriaEl) categoriaEl.textContent = item.categoria;
    if (preguntaEl) preguntaEl.textContent = item.pregunta;

    if (siluetaEl) {
        siluetaEl.innerHTML = renderizarImagenSombra(item);
    }
    if (botonEl) {
        botonEl.classList.toggle("descubierta", yaDescubierta);
    }
    if (mensajeEl) {
        mensajeEl.textContent = yaDescubierta
            ? `¡Muy bien! Respuesta: ${item.respuesta}`
            : "Toca la sombra para ver la imagen y su respuesta.";
    }
    if (btnAnt) btnAnt.disabled = sombrasEstado.indice === 0;
    if (btnSig) {
        btnSig.textContent = sombrasEstado.indice < total - 1 ? "Siguiente →" : "Finalizar ✨";
    }
}

function revelarSombraActual() {
    const idx = sombrasEstado.indice;
    const item = sombrasEstado.ronda[idx];
    if (!item) return;

    if (!sombrasEstado.descubiertas.includes(idx)) {
        sombrasEstado.descubiertas.push(idx);
    }

    const botonEl = document.getElementById("zona-sombra-btn");
    const mensajeEl = document.getElementById("mensaje-sombra");
    const progresoEl = document.getElementById("progreso-sombras");

    if (botonEl) botonEl.classList.add("descubierta");
    if (mensajeEl) {
        mensajeEl.textContent = `¡Muy bien! Respuesta: ${item.respuesta}`;
    }
    if (progresoEl) {
        progresoEl.textContent = `Pregunta ${idx + 1} de ${sombrasEstado.ronda.length} | ✨ ${sombrasEstado.descubiertas.length} descubiertas`;
    }

    pintarSelectorSombras();
}

function anteriorSombra() {
    if (sombrasEstado.indice > 0) {
        sombrasEstado.indice--;
        pintarSelectorSombras();
        pintarPreguntaSombra();
    }
}

function siguienteSombra() {
    const total = sombrasEstado.ronda.length;
    if (sombrasEstado.indice < total - 1) {
        sombrasEstado.indice++;
        pintarSelectorSombras();
        pintarPreguntaSombra();
    } else {
        const finalEl = document.getElementById("final-sombras");
        if (finalEl) {
            finalEl.style.display = "block";
            finalEl.innerHTML = `✨ ¡Qué maravilla! Hoy descubriste ${sombrasEstado.descubiertas.length} de ${total} datos nuevos de Colombia. ¡Tu curiosidad te lleva muy lejos!`;
        }
        marcarJuegoCompletado('sombras');
    }
}

const juegosCompletadosRonda = new Set();
let granLogroMostrado = false;

function marcarJuegoCompletado(claveJuego) {
    juegosCompletadosRonda.add(claveJuego);

    if (
        juegosCompletadosRonda.has('sopa') &&
        juegosCompletadosRonda.has('mapa') &&
        juegosCompletadosRonda.has('sombras') &&
        !granLogroMostrado
    ) {
        granLogroMostrado = true;
        const modal = document.getElementById('modal-gran-logro');
        if (modal) modal.style.display = 'flex';
    }
}

function cerrarGranLogro() {
    const modal = document.getElementById('modal-gran-logro');
    if (modal) modal.style.display = 'none';
}