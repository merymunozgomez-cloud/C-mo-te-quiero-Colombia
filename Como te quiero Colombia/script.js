    function abrirJuego(idJuego) {
        document.getElementById('menu-tarjetas').style.display = 'none';

        const juegos = document.querySelectorAll('.zona-juego');
        juegos.forEach(juego => juego.style.display = 'none');

        document.getElementById(idJuego).style.display = 'block';

        // Si abre el juego de departamentos, inicia/carga la sopa de letras
        if (idJuego === 'juego-regiones') {
            iniciarSopaDepartamentos();
        }
    }

    function volverAlMenu() {
        const juegos = document.querySelectorAll('.zona-juego');
        juegos.forEach(juego => juego.style.display = 'none');

        document.getElementById('menu-tarjetas').style.display = '';
    }

    /* ==========================================
       LÓGICA DE LA SOPA DE LETRAS (DEPARTAMENTOS)
       ========================================== */
   // Lista completa de los 32 departamentos de Colombia (sin tildes para facilitar la búsqueda)
const TODOS_LOS_DEPARTAMENTOS = [
    'AMAZONAS', 'ANTIOQUIA', 'ARAUCA', 'ATLANTICO', 'BOLIVAR', 'BOYACA',
    'CALDAS', 'CAQUETA', 'CASANARE', 'CAUCA', 'CESAR', 'CHOCO',
    'CORDOBA', 'CUNDINAMARCA', 'GUAINIA', 'GUAVIARE', 'HUILA', 'LA GUAJIRA',
    'MAGDALENA', 'META', 'NARINO', 'NORTE DE SANTANDER', 'PUTUMAYO', 'QUINDIO',
    'RISARALDA', 'SAN ANDRES', 'SANTANDER', 'SUCRE', 'TOLIMA', 'VALLE DEL CAUCA',
    'VAUPES', 'VICHADA'
];

const CANTIDAD_POR_RONDA = 6; // Puedes subirlo a 8 si quieres más reto
const TAMANO = 12; // 12x12 permite palabras más largas con comodidad

let departamentosRonda = []; // Aquí quedarán solo los elegidos para esta ronda
let cuadricula = [];
let encontradas = [];
let seleccionando = false;
let celdaInicio = null;
let celdasActuales = [];

function obtenerDepartamentosAleatorios(lista, cantidad) {
    // Copia la lista, la mezcla (Fisher-Yates) y toma los primeros 'cantidad'
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia.slice(0, cantidad);
}

function iniciarSopaDepartamentos() {
    cuadricula = Array.from({ length: TAMANO }, () => Array(TAMANO).fill(''));
    encontradas = [];
    document.getElementById('mensaje-ganador').style.display = 'none';

    // Elegir nuevos departamentos al azar en cada ronda o al pulsar "Mezclar letras"
    departamentosRonda = obtenerDepartamentosAleatorios(TODOS_LOS_DEPARTAMENTOS, CANTIDAD_POR_RONDA);

    // Colocar cada departamento elegido (sin espacios si se quiere en una sola línea, o quitando espacios)
    departamentosRonda.forEach(palabra => {
        const limpia = palabra.replace(/\s+/g, '');
        colocarPalabra(limpia);
    });

    // Rellenar espacios vacíos con letras al azar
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

        while (!colocada && intentos < 200) {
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
        tablero.innerHTML = '';

        for (let f = 0; f < TAMANO; f++) {
            for (let c = 0; c < TAMANO; c++) {
                const celda = document.createElement('div');
                celda.className = 'celda-letra';
                celda.textContent = cuadricula[f][c];
                celda.dataset.fila = f;
                celda.dataset.col = c;

                celda.addEventListener('mousedown', () => iniciarSeleccion(f, c));
                celda.addEventListener('mouseenter', () => actualizarSeleccion(f, c));

                tablero.appendChild(celda);
            }
        }

        window.addEventListener('mouseup', finalizarSeleccion);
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

        // Limpiar selección previa
        document.querySelectorAll('.celda-letra.seleccionada').forEach(el => {
            el.classList.remove('seleccionada');
        });
        celdasActuales = [];

        const fIni = celdaInicio.f;
        const cIni = celdaInicio.c;

        // Permitir línea recta horizontal o vertical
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
        document.getElementById('mensaje-ganador').style.display = 'block';
    }
} else {
    celdasActuales.forEach(el => el.classList.remove('seleccionada'));
}

        celdasActuales = [];
        celdaInicio = null;
    }
