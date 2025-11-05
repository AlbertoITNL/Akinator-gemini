import { enviarMensajeGemini } from "./model.js";

const chatBox = document.getElementById("chat-box");
const respBtns = document.querySelectorAll(".resp-btn");

let preguntaActual = "";
let historial = [];
let contadorPreguntas = 0;
const MAX_PREGUNTAS = 10;
let adivinando = false;

// === Crear contador ===
const contadorDiv = document.createElement("div");
contadorDiv.classList.add("counter");
chatBox.before(contadorDiv);

// === Agregar mensajes al chat ===
function agregarMensaje(texto, tipo) {
  const msg = document.createElement("div");
  msg.classList.add("message", tipo);
  msg.textContent = texto;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// === Activar o desactivar botones ===
function toggleBotones(estado) {
  respBtns.forEach(btn => (btn.disabled = !estado));
  if (!estado) {
    respBtns.forEach(btn => (btn.style.transform = "scale(0.95)"));
  } else {
    respBtns.forEach(btn => (btn.style.transform = "scale(1)"));
  }
}

// === Actualizar contador visual ===
function actualizarContador() {
  contadorDiv.textContent = adivinando
    ? "🤔 Intentando adivinar..."
    : `Pregunta ${contadorPreguntas} de ${MAX_PREGUNTAS}`;
}

// === Nueva pregunta o intento de adivinanza ===
async function siguientePaso(respuestaUsuario = "") {
  if (respuestaUsuario) historial.push(`Pregunta: ${preguntaActual} | Respuesta: ${respuestaUsuario}`);

  if (contadorPreguntas >= MAX_PREGUNTAS) {
    adivinando = true;
    actualizarContador();
    toggleBotones(false);
    agregarMensaje("🧞‍♂️ Déjame pensar quién podría ser...", "bot");

    const prompt = `
    Según las siguientes respuestas:
    ${historial.join("\n")}
    Adivina el personaje en una frase corta.
    `;

    const resultado = await enviarMensajeGemini(prompt);
    agregarMensaje(`Creo que estás pensando en: ${resultado}`, "bot");
    mostrarBotonesFinales();
    return;
  }

  const prompt =
    contadorPreguntas === 0
      ? "Inicia un juego para adivinar un personaje. Haz una pregunta cerrada tipo '¿Tu personaje aparece en la televisión?'"
      : `Basándote en las respuestas previas (${historial.join(", ")}), formula otra pregunta cerrada de sí/no.`;

  toggleBotones(false);
  const pregunta = await enviarMensajeGemini(prompt);
  preguntaActual = pregunta;
  contadorPreguntas++;
  actualizarContador();

  agregarMensaje(pregunta, "bot");
  toggleBotones(true);
}

// === Manejar clics de respuesta ===
respBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const respuesta = btn.dataset.resp;
    agregarMensaje(respuesta, "user");
    toggleBotones(false);
    setTimeout(() => siguientePaso(respuesta), 600);
  });
});

// === Mostrar botones finales ===
function mostrarBotonesFinales() {
  const contenedor = document.createElement("div");
  contenedor.classList.add("final-btns");

  const btnAdivino = document.createElement("button");
  btnAdivino.textContent = "¡Adivinaste!";
  btnAdivino.classList.add("win-btn");

  const btnFallo = document.createElement("button");
  btnFallo.textContent = "¡Ese no es!";
  btnFallo.classList.add("lose-btn");

  btnAdivino.onclick = () => {
    agregarMensaje("🎉 ¡Qué bien, he acertado!", "bot");
    contenedor.innerHTML = "";
    const reiniciar = document.createElement("button");
    reiniciar.textContent = "¡Intentar otro personaje!";
    reiniciar.classList.add("restart-btn");
    reiniciar.onclick = reiniciarJuego;
    contenedor.appendChild(reiniciar);
  };

  btnFallo.onclick = () => {
    agregarMensaje("😅 Ok, déjame intentarlo otra vez...", "bot");
    contenedor.remove();
    reiniciarPreguntas();
  };

  contenedor.appendChild(btnAdivino);
  contenedor.appendChild(btnFallo);
  chatBox.appendChild(contenedor);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// === Reiniciar sin recargar ===
function reiniciarPreguntas() {
  contadorPreguntas = 0;
  historial = [];
  adivinando = false;
  actualizarContador();
  siguientePaso();
}

// === Reiniciar juego completo ===
function reiniciarJuego() {
  chatBox.innerHTML = "";
  historial = [];
  contadorPreguntas = 0;
  adivinando = false;
  actualizarContador();
  agregarMensaje("Piensa en un personaje... ¡Vamos a empezar otra vez!", "bot");
  siguientePaso();
}

// === Inicio del juego ===
window.onload = () => {
  agregarMensaje("Piensa en un personaje... 🧞‍♂️ ¡Vamos a comenzar!", "bot");
  actualizarContador();
  setTimeout(() => siguientePaso(), 1200);
};

