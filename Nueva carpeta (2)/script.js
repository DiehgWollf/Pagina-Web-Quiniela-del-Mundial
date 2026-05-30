// Base de Datos Oficial con los 48 equipos distribuidos en 12 grupos
const gruposData = {
    "A": ["Argentina", "Arabia Saudita", "México", "Polonia"],
    "B": ["Francia", "Australia", "Dinamarca", "Túnez"],
    "C": ["España", "Costa Rica", "Alemania", "Japón"],
    "D": ["Bélgica", "Canadá", "Marruecos", "Croacia"],
    "E": ["Brasil", "Serbia", "Suiza", "Camerún"],
    "F": ["Portugal", "Ghana", "Uruguay", "Corea del Sur"],
    "G": ["Inglaterra", "Irán", "Estados Unidos", "Gales"],
    "H": ["Senegal", "Países Bajos", "Ecuador", "Qatar"],
    "I": ["Italia", "Colombia", "Suecia", "Nigeria"],
    "J": ["Chile", "Perú", "Venezuela", "Bolivia"],
    "K": ["Ucrania", "Escocia", "Austria", "Turquía"],
    "L": ["Noruega", "Rumania", "Argelia", "Egipto"]
};

// Arreglos de control para el avance de llaves del bracket
let clasificadosR32 = Array(32).fill("");
let ganadoresR32 = Array(16).fill("");
let ganadoresR16 = Array(8).fill("");
let ganadoresQF = Array(4).fill("");
let ganadoresSF = Array(2).fill("");
let campeon = "";

// Escuchamos el evento de carga del navegador para armar la quiniela
document.addEventListener("DOMContentLoaded", () => {
    crearQuinielaUI();
    crearLlavesVacias();
    actualizarMundial();
});

// Cambia de sección visible entre Fase de Grupos y Eliminatorias
function cambiarPestana(tab) {
    const tabGrupos = document.getElementById("section-grupos");
    const tabEliminatorias = document.getElementById("section-eliminatorias");
    const btnGrupos = document.getElementById("btn-tab-grupos");
    const btnEliminatorias = document.getElementById("btn-tab-eliminatorias");

    if (tab === 'grupos') {
        tabGrupos.classList.add("active");
        tabEliminatorias.classList.remove("active");
        btnGrupos.classList.add("active");
        btnEliminatorias.classList.remove("active");
    } else {
        tabGrupos.classList.remove("active");
        tabEliminatorias.classList.add("active");
        btnGrupos.classList.remove("active");
        btnEliminatorias.classList.add("active");
    }
}

// Dibuja en pantalla los 12 grupos con sus tablas
function crearQuinielaUI() {
    const container = document.getElementById("grupos-container");
    container.innerHTML = "";

    Object.keys(gruposData).forEach(letra => {
        const equipos = gruposData[letra];
        const grupoCard = document.createElement("div");
        grupoCard.className = "group-card";
        grupoCard.id = `card-grupo-${letra}`;

        grupoCard.innerHTML = `
            <div>
                <div class="group-header">
                    <h2 class="group-title">GRUPO ${letra}</h2>
                    <span class="group-badge">Fase de Grupos</span>
                </div>
                <div class="match-list" id="partidos-${letra}">
                    ${generarPartidosHTML(letra, equipos)}
                </div>
            </div>
            <div style="margin-top: 1rem; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 1rem;">
                <h3 class="table-title">Tabla de Posiciones</h3>
                <div class="table-container">
                    <table class="positions-table">
                        <thead>
                            <tr>
                                <th>Equipo</th>
                                <th class="text-center">PTS</th>
                                <th class="text-center">PJ</th>
                                <th class="text-center">DG</th>
                                <th class="text-center">GF</th>
                            </tr>
                        </thead>
                        <tbody id="tabla-body-${letra}">
                            ${equipos.map(eq => `
                                <tr id="fila-${letra}-${eq.replace(/\s+/g, '')}" class="table-row">
                                    <td class="table-cell team-cell">
                                        <span class="rank-number rank-normal">0</span>
                                        <span class="team-normal">${eq}</span>
                                    </td>
                                    <td class="table-cell text-center points-cell" data-stat="pts">0</td>
                                    <td class="table-cell text-center" style="color: var(--text-muted);" data-stat="pj">0</td>
                                    <td class="table-cell text-center" style="color: var(--text-muted);" data-stat="dg">0</td>
                                    <td class="table-cell text-center" style="color: var(--text-muted);" data-stat="gf">0</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        container.appendChild(grupoCard);
    });
}

// Genera las 6 combinaciones lógicas de partidos para cada grupo
function generarPartidosHTML(grupo, equipos) {
    const combinaciones = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]];
    let html = "";
    combinaciones.forEach((comb, idx) => {
        const eq1 = equipos[comb[0]];
        const eq2 = equipos[comb[1]];
        html += `
            <div class="match-item">
                <div class="team-name team-local">
                    <span title="${eq1}">${eq1}</span>
                </div>
                <div class="score-inputs">
                    <input 
                        type="text" 
                        inputmode="numeric"
                        pattern="[0-9]*"
                        maxlength="2"
                        placeholder="-"
                        id="goles-${grupo}-${idx}-0"
                        oninput="filtrarEntrada(this); actualizarMundial()"
                        class="score-input"
                    >
                    <span class="score-separator">x</span>
                    <input 
                        type="text" 
                        inputmode="numeric"
                        pattern="[0-9]*"
                        maxlength="2"
                        placeholder="-"
                        id="goles-${grupo}-${idx}-1"
                        oninput="filtrarEntrada(this); actualizarMundial()"
                        class="score-input"
                    >
                </div>
                <div class="team-name team-visitor">
                    <span title="${eq2}">${eq2}</span>
                </div>
            </div>
        `;
    });
    return html;
}

// Inicializa el árbol de partidos vacíos en el bracket
function crearLlavesVacias() {
    dibujarBloqueBracket('bracket-l-r32', 'r32', 8, 0);
    dibujarBloqueBracket('bracket-r-r32', 'r32', 8, 8);
    dibujarBloqueBracket('bracket-l-r16', 'r16', 4, 0);
    dibujarBloqueBracket('bracket-r-r16', 'r16', 4, 4);
    dibujarBloqueBracket('bracket-l-qf', 'qf', 2, 0);
    dibujarBloqueBracket('bracket-r-qf', 'qf', 2, 2);
    dibujarBloqueBracket('bracket-l-sf', 'sf', 1, 0);
    dibujarBloqueBracket('bracket-r-sf', 'sf', 1, 1);
    dibujarBloqueBracket('bracket-final-match', 'final', 1, 0);
}

// Dibuja las cajas individuales de equipos en las llaves
function dibujarBloqueBracket(idContenedor, fase, totalPartidos, offset) {
    const container = document.getElementById(idContenedor);
    container.innerHTML = "";

    for (let i = 0; i < totalPartidos; i++) {
        const matchIdx = offset + i;
        container.innerHTML += `
            <div class="bracket-match-card">
                <div class="bracket-teams">
                    <div class="bracket-team-row">
                        <span id="${fase}-${matchIdx}-eq0" class="bracket-team-name">Esperando...</span>
                        <div class="bracket-score-wrapper">
                            <input 
                                type="text" 
                                inputmode="numeric"
                                pattern="[0-9]*"
                                maxlength="2"
                                placeholder="-" 
                                id="goles-${fase}-${matchIdx}-0" 
                                oninput="filtrarEntrada(this); actualizarLlaves()"
                                class="bracket-score-box"
                            >
                            <input 
                                type="text" 
                                inputmode="numeric"
                                pattern="[0-9]*"
                                maxlength="2"
                                placeholder="P" 
                                id="pen-${fase}-${matchIdx}-0" 
                                title="Penales en empate"
                                oninput="filtrarEntrada(this); actualizarLlaves()"
                                class="bracket-pen-box hidden"
                            >
                        </div>
                    </div>
                    <div class="bracket-team-row">
                        <span id="${fase}-${matchIdx}-eq1" class="bracket-team-name">Esperando...</span>
                        <div class="bracket-score-wrapper">
                            <input 
                                type="text" 
                                inputmode="numeric"
                                pattern="[0-9]*"
                                maxlength="2"
                                placeholder="-" 
                                id="goles-${fase}-${matchIdx}-1" 
                                oninput="filtrarEntrada(this); actualizarLlaves()"
                                class="bracket-score-box"
                            >
                            <input 
                                type="text" 
                                inputmode="numeric"
                                pattern="[0-9]*"
                                maxlength="2"
                                placeholder="P" 
                                id="pen-${fase}-${matchIdx}-1" 
                                title="Penales en empate"
                                oninput="filtrarEntrada(this); actualizarLlaves()"
                                class="bracket-pen-box hidden"
                            >
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}

// Filtro de seguridad que elimina letras, símbolos y restringe a un máximo de 2 dígitos
function filtrarEntrada(input) {
    const original = input.value;
    let limpio = original.replace(/[^0-9]/g, '');
    
    if (limpio.length > 2) {
        limpio = limpio.slice(0, 2);
    }
    
    if (original !== limpio) {
        input.value = limpio;
        mostrarAlerta("⚠️ Solo se permiten números enteros de 1 o 2 dígitos (máximo 99).", "btn-outline");
    }
}

// Realiza el cálculo matemático de posiciones de un grupo individual
function calcularGrupo(grupo) {
    const equipos = gruposData[grupo];
    const stats = {};
    equipos.forEach(eq => {
        stats[eq] = { pts: 0, pj: 0, gf: 0, gc: 0, dg: 0, nombre: eq };
    });

    const combinaciones = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]];

    combinaciones.forEach((comb, idx) => {
        const eq1 = equipos[comb[0]];
        const eq2 = equipos[comb[1]];

        const input1 = document.getElementById(`goles-${grupo}-${idx}-0`).value;
        const input2 = document.getElementById(`goles-${grupo}-${idx}-1`).value;

        if (input1 !== "" && input2 !== "") {
            const g1 = parseInt(input1, 10);
            const g2 = parseInt(input2, 10);

            stats[eq1].pj += 1;
            stats[eq2].pj += 1;
            stats[eq1].gf += g1;
            stats[eq1].gc += g2;
            stats[eq2].gf += g2;
            stats[eq2].gc += g1;

            if (g1 > g2) {
                stats[eq1].pts += 3;
            } else if (g1 < g2) {
                stats[eq2].pts += 3;
            } else {
                stats[eq1].pts += 1;
                stats[eq2].pts += 1;
            }
        }
    });

    equipos.forEach(eq => {
        stats[eq].dg = stats[eq].gf - stats[eq].gc;
    });

    const ordenados = [...equipos].sort((a, b) => {
        if (stats[b].pts !== stats[a].pts) return stats[b].pts - stats[a].pts;
        if (stats[b].dg !== stats[a].dg) return stats[b].dg - stats[a].dg;
        return stats[b].gf - stats[a].gf;
    });

    const tbody = document.getElementById(`tabla-body-${grupo}`);
    tbody.innerHTML = "";

    ordenados.forEach((eq, rank) => {
        const esClasificado = rank < 2;
        tbody.innerHTML += `
            <tr class="table-row">
                <td class="table-cell team-cell">
                    <span class="rank-number ${esClasificado ? 'rank-highlight' : 'rank-normal'}">${rank + 1}</span>
                    <span class="${esClasificado ? 'team-highlight' : 'team-normal'}">${eq}</span>
                </td>
                <td class="table-cell text-center points-cell">${stats[eq].pts}</td>
                <td class="table-cell text-center" style="color: var(--text-muted);">${stats[eq].pj}</td>
                <td class="table-cell text-center" style="color: var(--text-muted);">${stats[eq].dg > 0 ? '+' + stats[eq].dg : stats[eq].dg}</td>
                <td class="table-cell text-center" style="color: var(--text-muted);">${stats[eq].gf}</td>
            </tr>
        `;
    });

    return ordenados.map(eq => stats[eq]);
}

// Recopila los clasificados de los 12 grupos y los acomoda simétricamente en la Ronda de 32
function actualizarMundial() {
    const primeros = [];
    const segundos = [];
    const terceros = [];

    Object.keys(gruposData).forEach(letra => {
        const resultados = calcularGrupo(letra);
        primeros.push(resultados[0]);
        segundos.push(resultados[1]);
        terceros.push(resultados[2]);
    });

    // Ordenamos los terceros lugares para rescatar los 8 mejores del mundial
    terceros.sort((a, b) => {
        if (b.pts !== a.pts) return b.pts - a.pts;
        if (b.dg !== a.dg) return b.dg - a.dg;
        return b.gf - a.gf;
    });

    const mejoresTerceros = terceros.slice(0, 8);

    // Formulación simétrica de 32 equipos (16 del ala izquierda, 16 del ala derecha)
    clasificadosR32 = [
        // === Ala Izquierda (Partidos 0 a 7) ===
        primeros[0].nombre,  mejoresTerceros[7]?.nombre || "3º Grupo H", 
        segundos[1].nombre,  segundos[2].nombre,
        primeros[3].nombre,  mejoresTerceros[5]?.nombre || "3º Grupo J",
        segundos[4].nombre,  segundos[5].nombre,
        primeros[6].nombre,  mejoresTerceros[3]?.nombre || "3º Grupo L",
        segundos[7].nombre,  segundos[8].nombre,
        primeros[9].nombre,  primeros[10].nombre,
        segundos[11].nombre, primeros[11].nombre,

        // === Ala Derecha (Partidos 8 a 15) ===
        primeros[1].nombre,  mejoresTerceros[6]?.nombre || "3º Grupo I",
        segundos[0].nombre,  segundos[3].nombre,
        primeros[2].nombre,  mejoresTerceros[4]?.nombre || "3º Grupo K",
        segundos[6].nombre,  segundos[9].nombre,
        primeros[4].nombre,  mejoresTerceros[2]?.nombre || "3º Grupo G",
        primeros[5].nombre,  segundos[10].nombre,
        primeros[7].nombre,  mejoresTerceros[1]?.nombre || "3º Grupo F",
        primeros[8].nombre,  mejoresTerceros[0]?.nombre || "3º Grupo E"
    ];

    // Colocar las selecciones en las casillas correspondientes
    for (let i = 0; i < 16; i++) {
        const eq0 = clasificadosR32[i * 2] || "Esperando...";
        const eq1 = clasificadosR32[i * 2 + 1] || "Esperando...";
        document.getElementById(`r32-${i}-eq0`).innerText = eq0;
        document.getElementById(`r32-${i}-eq1`).innerText = eq1;
    }

    actualizarLlaves();
}

// Evalúa y avanza dinámicamente a los ganadores por todas las rondas eliminatorias
function actualizarLlaves() {
    // 1. Ronda 32 -> Octavos (R16)
    for (let i = 0; i < 16; i++) {
        ganadoresR32[i] = determinarGanador('r32', i);
    }

    // Distribuir ganadores a Octavos (4 Izquierda, 4 Derecha)
    for (let i = 0; i < 4; i++) {
        // Izquierda
        document.getElementById(`r16-${i}-eq0`).innerText = ganadoresR32[i * 2] || "Ganador R32";
        document.getElementById(`r16-${i}-eq1`).innerText = ganadoresR32[i * 2 + 1] || "Ganador R32";

        // Derecha
        document.getElementById(`r16-${i + 4}-eq0`).innerText = ganadoresR32[(i + 4) * 2] || "Ganador R32";
        document.getElementById(`r16-${i + 4}-eq1`).innerText = ganadoresR32[(i + 4) * 2 + 1] || "Ganador R32";
    }

    // 2. Octavos (R16) -> Cuartos (QF)
    for (let i = 0; i < 8; i++) {
        ganadoresR16[i] = determinarGanador('r16', i);
    }

    // Distribuir en Cuartos (2 Izquierda, 2 Derecha)
    for (let i = 0; i < 2; i++) {
        // Izquierda
        document.getElementById(`qf-${i}-eq0`).innerText = ganadoresR16[i * 2] || "Ganador R16";
        document.getElementById(`qf-${i}-eq1`).innerText = ganadoresR16[i * 2 + 1] || "Ganador R16";

        // Derecha
        document.getElementById(`qf-${i + 2}-eq0`).innerText = ganadoresR16[(i + 2) * 2] || "Ganador R16";
        document.getElementById(`qf-${i + 2}-eq1`).innerText = ganadoresR16[(i + 2) * 2 + 1] || "Ganador R16";
    }

    // 3. Cuartos (QF) -> Semis (SF)
    for (let i = 0; i < 4; i++) {
        ganadoresQF[i] = determinarGanador('qf', i);
    }

    // Semis (1 Izquierda, 1 Derecha)
    document.getElementById(`sf-${0}-eq0`).innerText = ganadoresQF[0] || "Ganador QF";
    document.getElementById(`sf-${0}-eq1`).innerText = ganadoresQF[1] || "Ganador QF";

    document.getElementById(`sf-${1}-eq0`).innerText = ganadoresQF[2] || "Ganador QF";
    document.getElementById(`sf-${1}-eq1`).innerText = ganadoresQF[3] || "Ganador QF";

    // 4. Semis (SF) -> Final Única (Centro)
    ganadoresSF[0] = determinarGanador('sf', 0);
    ganadoresSF[1] = determinarGanador('sf', 1);

    document.getElementById(`final-0-eq0`).innerText = ganadoresSF[0] || "Finalista Izq";
    document.getElementById(`final-0-eq1`).innerText = ganadoresSF[1] || "Finalista Der";

    // 5. Determinar el Campeón absoluto
    campeon = determinarGanador('final', 0);
    const campeonDisplay = document.getElementById("campeon-display");
    if (campeon) {
        campeonDisplay.innerText = campeon;
        campeonDisplay.style.color = "var(--color-lime)";
    } else {
        campeonDisplay.innerText = "¿Quién ganará?";
        campeonDisplay.style.color = "#ffffff";
    }
}

// Analiza goles ingresados y decide el ganador (desempata por penales en caso de empate)
function determinarGanador(fase, matchIdx) {
    const eq0 = document.getElementById(`${fase}-${matchIdx}-eq0`).innerText;
    const eq1 = document.getElementById(`${fase}-${matchIdx}-eq1`).innerText;

    if (eq0.includes("Esperando") || eq0.includes("Ganador") || eq0.includes("Finalista")) return "";

    const input0 = document.getElementById(`goles-${fase}-${matchIdx}-0`).value;
    const input1 = document.getElementById(`goles-${fase}-${matchIdx}-1`).value;

    const penInput0 = document.getElementById(`pen-${fase}-${matchIdx}-0`);
    const penInput1 = document.getElementById(`pen-${fase}-${matchIdx}-1`);

    if (input0 !== "" && input1 !== "") {
        const g0 = parseInt(input0, 10);
        const g1 = parseInt(input1, 10);

        if (g0 > g1) {
            penInput0.classList.add("hidden");
            penInput1.classList.add("hidden");
            return eq0;
        } else if (g1 > g0) {
            penInput0.classList.add("hidden");
            penInput1.classList.add("hidden");
            return eq1;
                } else {
            penInput0.classList.remove("hidden");
            penInput1.classList.remove("hidden");

            const p0 = parseInt(penInput0.value, 10);
            const p1 = parseInt(penInput1.value, 10);

            if (!isNaN(p0) && !isNaN(p1)) {
                return p0 > p1 ? eq0 : eq1;
            }
        }
    } else {
        penInput0.classList.add("hidden");
        penInput1.classList.add("hidden");
    }
    return "";
}

// Rellena la totalidad del mundial con marcadores aleatorios lógicos
function simularMundialAleatorio() {
    mostrarAlerta("🎲 Simulando Torneo por Computadora...", "btn-lime");

    // Simular Fase de Grupos
    Object.keys(gruposData).forEach(letra => {
        for (let i = 0; i < 6; i++) {
            const g0 = Math.floor(Math.random() * 4);
            const g1 = Math.floor(Math.random() * 4);
            document.getElementById(`goles-${letra}-${i}-0`).value = g0;
            document.getElementById(`goles-${letra}-${i}-1`).value = g1;
        }
    });

    actualizarMundial();

    // Simular Fases Eliminatorias
    const fases = ['r32', 'r16', 'qf', 'sf', 'final'];
    fases.forEach(fase => {
        const total = fase === 'r32' ? 16 : (fase === 'r16' ? 8 : (fase === 'qf' ? 4 : (fase === 'sf' ? 2 : 1)));
        
        for (let i = 0; i < total; i++) {
            const g0 = Math.floor(Math.random() * 4);
            const g1 = Math.floor(Math.random() * 4);
            
            document.getElementById(`goles-${fase}-${i}-0`).value = g0;
            document.getElementById(`goles-${fase}-${i}-1`).value = g1;

            if (g0 === g1) {
                const pen0 = Math.floor(Math.random() * 3) + 4;
                let pen1 = Math.floor(Math.random() * 3) + 4;
                while (pen0 === pen1) {
                    pen1 = Math.floor(Math.random() * 3) + 4;
                }
                document.getElementById(`pen-${fase}-${i}-0`).value = pen0;
                document.getElementById(`pen-${fase}-${i}-1`).value = pen1;
            }
        }
        actualizarLlaves();
    });

    cambiarPestana('eliminatorias');
    mostrarAlerta("🏆 ¡Mundial simulado! Campeón coronado.", "btn-green");
}

// Reinicia todos los casilleros del juego a cero
function limpiarTodo() {
    const inputs = document.querySelectorAll("input");
    inputs.forEach(input => {
        input.value = "";
        if (input.id.includes("pen")) input.classList.add("hidden");
    });

    actualizarMundial();
    cambiarPestana('grupos');
    mostrarAlerta("🔄 Quiniela reiniciada.", "btn-outline");
}

// Toma captura de la interfaz y la guarda en la computadora del usuario
function exportarAPDF() {
    mostrarAlerta("💾 Generando archivo PDF...", "btn-green");

    const tabGrupos = document.getElementById("section-grupos");
    const tabEliminatorias = document.getElementById("section-eliminatorias");
    
    tabGrupos.style.display = "block";
    tabEliminatorias.style.display = "block";

    const elemento = document.getElementById("quiniela-pdf-area");
    
    const opciones = {
        margin:       [8, 8, 8, 8],
        filename:     'mi-quiniela-bracket.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { 
            scale: 2, 
            useCORS: true,
            backgroundColor: '#060b08' 
        },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };

    html2pdf().set(opciones).from(elemento).save().then(() => {
        tabGrupos.style.display = "";
        tabEliminatorias.style.display = "";
        mostrarAlerta("¡Tu Quiniela PDF se ha descargado!", "btn-green");
    }).catch(error => {
        console.error(error);
        tabGrupos.style.display = "";
        tabEliminatorias.style.display = "";
        mostrarAlerta("Error al generar PDF.", "btn-outline");
    });
}

// Disparador de banners de alerta flotantes
function mostrarAlerta(mensaje, clases = "btn-green") {
    const toast = document.getElementById("notificacion");
    const texto = document.getElementById("notificacion-texto");
    const icono = document.getElementById("notif-symbol");
    
    toast.className = `notif-toast ${clases} show`;
    texto.innerText = mensaje;
    
    if (clases.includes("btn-outline")) {
        icono.innerText = "⚠️";
        toast.style.backgroundColor = "var(--color-rose)";
        toast.style.color = "#ffffff";
    } else if (clases.includes("btn-lime")) {
        icono.innerText = "🎲";
        toast.style.backgroundColor = "var(--color-lime)";
        toast.style.color = "#050b07";
    } else {
        icono.innerText = "✅";
        toast.style.backgroundColor = "var(--color-green)";
        toast.style.color = "#ffffff";
    }
    
    setTimeout(() => {
        toast.classList.remove("show");
    }, 3500);
}

