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
    'CORDOBA', 'CUNDINAMARCA', 'GUAINIA', 'GUAVIARE', 'HUILA', 'LA GUAJIRA',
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
        }
    } else {
        celdasActuales.forEach(el => el.classList.remove('seleccionada'));
    }

    celdasActuales = [];
    celdaInicio = null;
}

/* ==========================================
   JUEGO 3: MAPA INTERACTIVO (11 PREGUNTAS)
   ========================================== */
const mapaZonasPuntos = [
    { id: "cartagena", label: "🏰", x: 33, y: 23 },
    { id: "sierra", label: "🏔️", x: 52, y: 27 },
    { id: "flamenco", label: "🦩", x: 60, y: 27 },
    { id: "venezuela", label: "VE", x: 83, y: 40 },
    { id: "medellin", label: "💐", x: 39, y: 55 },
    { id: "arepa", label: "🫓", x: 55, y: 44 },
    { id: "palma", label: "🌴", x: 48, y: 46 },
    { id: "ballenas", label: "🐋", x: 22, y: 53 },
    { id: "tambor", label: "🥁", x: 52, y: 72 },
    { id: "tortuga", label: "🐢", x: 62, y: 72 },
    { id: "bandera", label: "CO", x: 86, y: 82 },
    { id: "ecuador", label: "EC", x: 29, y: 82 },
    { id: "brasil", label: "BR", x: 75, y: 82 },
    { id: "peru", label: "PE", x: 47, y: 89 }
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
        pregunta: "¿Qué comida redonda hecha de maíz se come en el desayuno en toda Colombia?",
        ayuda: "Toca el punto 🫓 donde está la arepa.",
        correctaId: "arepa",
        respuestaTexto: "La arepa",
        candidatos: ["arepa", "medellin", "tambor"]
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
    indice: 0,
    estrellas: 0,
    acertadas: []
};

function esZonaCorrecta(item, zonaId) {
    if (Array.isArray(item.correctasIds)) {
        return item.correctasIds.includes(zonaId);
    }
    return zonaId === item.correctaId;
}

function iniciarJuegoMapa() {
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

    mapaPreguntasLista.forEach((_, idx) => {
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
    const total = mapaPreguntasLista.length;
    const item = mapaPreguntasLista[mapaJuegoEstado.indice];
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

    const zonasVisibles = mapaZonasPuntos.filter(z => item.candidatos.includes(z.id));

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
    const item = mapaPreguntasLista[mapaJuegoEstado.indice];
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
    const total = mapaPreguntasLista.length;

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
    if (mapaJuegoEstado.indice < mapaPreguntasLista.length - 1) {
        mapaJuegoEstado.indice++;
        pintarSelectorPreguntasMapa();
        pintarPreguntaMapa();
    } else {
        const finalEl = document.getElementById("final-mapa");
        if (finalEl) {
            finalEl.style.display = "block";
            finalEl.innerHTML = `🎉 ¡Felicitaciones! Completaste las ${mapaPreguntasLista.length} preguntas en el mapa y ganaste ${mapaJuegoEstado.estrellas} ⭐ 🎉`;
        }
    }
}