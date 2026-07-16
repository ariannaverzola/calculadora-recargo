"use strict";

const form = document.getElementById("calculatorForm");
const amountInput = document.getElementById("amount");
const amountError = document.getElementById("amountError");

const resultsSection = document.getElementById("resultsSection");
const originalAmount = document.getElementById("originalAmount");
const surchargeAmount = document.getElementById("surchargeAmount");
const totalAmount = document.getElementById("totalAmount");
const percentageLabel = document.getElementById("percentageLabel");

const customerComment = document.getElementById("customerComment");
const copyButton = document.getElementById("copyButton");
const copyFeedback = document.getElementById("copyFeedback");

/**
 * Convierte un importe escrito con coma o punto
 * en un número válido.
 */
function parseAmount(value) {
  const cleanValue = String(value)
    .trim()
    .replace(/\s/g, "");

  if (!cleanValue) {
    throw new Error("Introduce el importe pendiente.");
  }

  let normalizedValue = cleanValue;

  if (
    normalizedValue.includes(".") &&
    normalizedValue.includes(",")
  ) {
    normalizedValue = normalizedValue
      .replace(/\./g, "")
      .replace(",", ".");
  } else {
    normalizedValue = normalizedValue.replace(",", ".");
  }

  const amount = Number(normalizedValue);

  if (!Number.isFinite(amount)) {
    throw new Error("Introduce un importe válido.");
  }

  if (amount <= 0) {
    throw new Error("El importe debe ser superior a 0 €.");
  }

  return amount;
}

/**
 * Redondea los importes a dos decimales.
 */
function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Formatea un número en euros.
 */
function formatMoney(value) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

/**
 * Devuelve el porcentaje seleccionado.
 */
function getSelectedPercentage() {
  const selectedOption = document.querySelector(
    'input[name="percentage"]:checked'
  );

  if (!selectedOption) {
    throw new Error("Selecciona un porcentaje.");
  }

  return Number(selectedOption.value);
}

/**
 * Genera el comentario para la gestión.
 */
function generateComment(
  amount,
  percentage,
  surcharge,
  total
) {
  return `Le informamos al cliente que en la siguiente cuota se aplicará un recargo del ${percentage}% sobre el importe pendiente.

Importe pendiente: ${formatMoney(amount)}

Recargo (${percentage}%): ${formatMoney(surcharge)}

Total que se cobrará en la siguiente cuota: ${formatMoney(total)}.

El cliente desea continuar con la gestión`;
}

/**
 * Calcula y muestra los resultados.
 */
function calculate() {
  amountError.textContent = "";
  amountInput.classList.remove("is-invalid");

  const amount = parseAmount(amountInput.value);
  const percentage = getSelectedPercentage();

  const surcharge = roundMoney(
    amount * percentage / 100
  );

  const total = roundMoney(
    amount + surcharge
  );

  originalAmount.textContent = formatMoney(amount);
  surchargeAmount.textContent = formatMoney(surcharge);
  totalAmount.textContent = formatMoney(total);
  percentageLabel.textContent = `${percentage}%`;

  customerComment.value = generateComment(
    amount,
    percentage,
    surcharge,
    total
  );

  resultsSection.classList.remove("d-none");
  copyFeedback.textContent = "";

  resultsSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

/**
 * Restaura el botón después de copiar.
 */
function resetCopyButton() {
  copyButton.innerHTML =
    '<i class="bi bi-copy me-2"></i>Copiar comentario';

  copyFeedback.textContent = "";
}

/**
 * Muestra la confirmación de copia.
 */
function showCopySuccess() {
  copyFeedback.textContent =
    "Comentario copiado correctamente.";

  copyButton.innerHTML =
    '<i class="bi bi-check-lg me-2"></i>Copiado';

  window.setTimeout(resetCopyButton, 2200);
}

/**
 * Copia el comentario al portapapeles.
 */
async function copyComment() {
  const comment = customerComment.value.trim();

  if (!comment) {
    copyFeedback.textContent =
      "Primero debes realizar el cálculo.";

    return;
  }

  try {
    await navigator.clipboard.writeText(comment);
    showCopySuccess();
  } catch {
    customerComment.removeAttribute("readonly");
    customerComment.focus();
    customerComment.select();

    customerComment.setSelectionRange(
      0,
      customerComment.value.length
    );

    const copied = document.execCommand("copy");

    customerComment.setAttribute("readonly", "");

    if (copied) {
      showCopySuccess();
    } else {
      copyFeedback.textContent =
        "No se ha podido copiar el comentario.";
    }
  }
}

/**
 * Limpia el mensaje de error cuando
 * el usuario vuelve a escribir.
 */
amountInput.addEventListener("input", () => {
  amountError.textContent = "";
  amountInput.classList.remove("is-invalid");
});

/**
 * Permite recalcular al cambiar el porcentaje
 * cuando los resultados ya están visibles.
 */
document
  .querySelectorAll('input[name="percentage"]')
  .forEach((option) => {
    option.addEventListener("change", () => {
      if (
        !resultsSection.classList.contains("d-none") &&
        amountInput.value.trim()
      ) {
        try {
          calculate();
        } catch {
          // No se muestra el error hasta pulsar Calcular.
        }
      }
    });
  });

form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    calculate();
  } catch (error) {
    amountInput.classList.add("is-invalid");

    amountError.textContent =
      error.message || "No se ha podido realizar el cálculo.";

    resultsSection.classList.add("d-none");
    amountInput.focus();
  }
});

copyButton.addEventListener("click", copyComment);