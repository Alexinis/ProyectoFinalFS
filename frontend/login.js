const API_BASE = "http://localhost:3000";

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  const mensaje = document.getElementById("mensaje");
  mensaje.innerText = "";
  mensaje.className = "";

  try {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role); // ✅ IMPORTANTE

      mensaje.innerText = "Login exitoso 🚀";

      setTimeout(() => {
        window.location.href = "index.html";
      }, 800);
    } else {
      mensaje.innerText = data.message || "Error al iniciar sesión";
      mensaje.classList.add("error");
    }
  } catch (error) {
    mensaje.innerText = "Error al conectar con el servidor";
    mensaje.classList.add("error");
  }
});