const API_BASE = "http://localhost:3000";
const API_URL = `${API_BASE}/api/guitars`;
const EXTERNAL_URL = `${API_BASE}/api/external/usd-mxn`;

const token = localStorage.getItem("token");
const role = localStorage.getItem("role");

let guitarIdEditing = null;
let usdToMxnRate = null;

// 🔒 Si no hay token, regresar a login
if (!token) {
  alert("Debes iniciar sesión");
  window.location.href = "login.html";
}

// ✅ Oculta el formulario si NO es admin
document.addEventListener("DOMContentLoaded", () => {
  const adminForm = document.getElementById("adminForm");
  if (adminForm && role !== "admin") {
    adminForm.style.display = "none";
  }
});

// ✅ Cargar tipo de cambio (API externa)
async function loadExchangeRate() {
  try {
    const res = await fetch(EXTERNAL_URL);
    const json = await res.json();

    if (!res.ok || !json.success) return;

    usdToMxnRate = Number(json.rate);

    const el = document.getElementById("exchangeInfo");
    if (el && usdToMxnRate) {
      el.innerText = `💱 Tipo de cambio: 1 USD ≈ ${usdToMxnRate.toFixed(2)} MXN`;
    }
  } catch (e) {
    console.log("No se pudo cargar tipo de cambio:", e.message);
  }
}

// 🔁 OBTENER GUITARRAS
async function getGuitars() {
  try {
    const res = await fetch(API_URL);
    const result = await res.json();
    const guitars = result.data || [];

    const container = document.getElementById("guitars");
    container.innerHTML = "";

    guitars.forEach((g) => {
      const priceMxn = Number(g.price || 0);
      const priceUsd = usdToMxnRate ? (priceMxn / usdToMxnRate) : null;

      const userButton =
        g.stock <= 0
          ? `<button disabled style="opacity:.5;cursor:not-allowed;">Sin stock</button>`
          : `<button onclick="requestGuitar('${g._id}')">Solicitar</button>`;

      container.innerHTML += `
        <div class="guitar">
          <b>${g.name}</b><br>
          <small>${g.brand}</small><br><br>

          🏷️ Categoría: ${g.category || "N/A"}<br>
          💲 Precio: ${priceMxn} MXN<br>
          ${priceUsd ? `💵 Aprox: $${priceUsd.toFixed(2)} USD<br>` : ""}
          📦 Stock: ${g.stock}

          <div class="actions">
            ${
              role === "admin"
                ? `
                  <button onclick='editGuitar(${JSON.stringify(g)})'>Editar</button>
                  <button class="delete" onclick="deleteGuitar('${g._id}')">Eliminar</button>
                `
                : userButton
            }
          </div>
        </div>
      `;
    });
  } catch (error) {
    alert("Error cargando guitarras");
    console.error(error);
  }
}

// ➕ CREATE (SOLO ADMIN)
async function addGuitar() {
  if (role !== "admin") {
    alert("Solo el administrador puede agregar");
    return;
  }

  const guitar = getFormData();

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(guitar),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Error al agregar guitarra");
      return;
    }

    clearForm();
    getGuitars();
  } catch (error) {
    alert("Error conectando con el servidor");
    console.error(error);
  }
}

// ✏️ EDITAR
function editGuitar(guitar) {
  if (role !== "admin") return;

  document.getElementById("name").value = guitar.name || "";
  document.getElementById("brand").value = guitar.brand || "";
  document.getElementById("price").value = guitar.price ?? "";
  document.getElementById("stock").value = guitar.stock ?? "";
  document.getElementById("category").value = guitar.category || "";

  guitarIdEditing = guitar._id;
}

// 🔄 UPDATE (SOLO ADMIN)
async function updateGuitar() {
  if (role !== "admin") {
    alert("Solo el administrador puede actualizar");
    return;
  }

  if (!guitarIdEditing) {
    alert("Selecciona una guitarra");
    return;
  }

  const guitar = getFormData();

  try {
    const res = await fetch(`${API_URL}/${guitarIdEditing}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(guitar),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Error al actualizar guitarra");
      return;
    }

    guitarIdEditing = null;
    clearForm();
    getGuitars();
  } catch (error) {
    alert("Error conectando con el servidor");
    console.error(error);
  }
}

// ❌ DELETE (SOLO ADMIN)
async function deleteGuitar(id) {
  if (role !== "admin") {
    alert("Solo el administrador puede eliminar");
    return;
  }

  if (!confirm("¿Eliminar esta guitarra?")) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Error al eliminar guitarra");
      return;
    }

    getGuitars();
  } catch (error) {
    alert("Error conectando con el servidor");
    console.error(error);
  }
}

// 🛒 SOLICITAR (BAJA STOCK EN 1 HASTA 0)
async function requestGuitar(id) {
  try {
    const res = await fetch(`${API_URL}/${id}/request`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "No se pudo solicitar");
      return;
    }

    alert("✅ Solicitud realizada, stock actualizado");
    getGuitars();
  } catch (e) {
    alert("Error conectando con el servidor");
  }
}

// 📦 DATOS FORM
function getFormData() {
  return {
    name: document.getElementById("name").value,
    brand: document.getElementById("brand").value,
    price: Number(document.getElementById("price").value),
    stock: Number(document.getElementById("stock").value),
    category: document.getElementById("category").value,
  };
}

// 🧹 LIMPIAR
function clearForm() {
  document.getElementById("name").value = "";
  document.getElementById("brand").value = "";
  document.getElementById("price").value = "";
  document.getElementById("stock").value = "";
  document.getElementById("category").value = "";
}

// 🚪 LOGOUT
document.addEventListener("DOMContentLoaded", () => {
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      window.location.href = "login.html";
    });
  }
});

// 🚀 INIT
loadExchangeRate().finally(getGuitars);