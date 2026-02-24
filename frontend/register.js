const API_URL = "http://127.0.0.1:3000"

document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault()

  const username = document.getElementById("username").value
  const password = document.getElementById("password").value
  const mensaje = document.getElementById("mensaje")

  mensaje.innerText = ""
  mensaje.className = ""

  try {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    })

    const data = await response.json()

    if (response.ok) {
      mensaje.innerText = "Usuario registrado correctamente 🚀"
      mensaje.classList.add("success")

      setTimeout(() => {
        window.location.href = "login.html"
      }, 1500)

    } else {
      mensaje.innerText = data.message || "Error al registrar usuario"
      mensaje.classList.add("error")
    }

  } catch (error) {
    mensaje.innerText = "No se pudo conectar con el servidor"
    mensaje.classList.add("error")
  }
})