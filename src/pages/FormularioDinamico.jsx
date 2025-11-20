import { useState, useEffect, useContext } from "react";
import { UserContext } from "../components/Context/UserContext";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { API_URL } from "../../config";

export default function FormularioDinamico() {
  const [dispositivos, setDispositivos] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [modelos, setModelos] = useState([]);
  const [user, setUser] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");

    // Si NO hay token, redirigir aunque el usuario vuelva hacia atrás
    if (!token) {
      navigate("/login", { replace: true });
    }
  }, []);


    useEffect(() => {
      const token = localStorage.getItem("token");
      if (token) {
        const decoded = jwtDecode(token);
        setUser(decoded);  
      }
    }, []);

  const [dispositivo, setDispositivo] = useState("");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");

  const [entrada, setEntrada] = useState(0);
  const [alcance, setAlcance] = useState(0);
  const [origen, setOrigen] = useState("");
  const [obsequios, setObsequios] = useState("");
  // 1️⃣ Cargar dispositivos al iniciar
  useEffect(() => {
    const fetchDispositivos = async () => {
      try {
        const res = await fetch(`${API_URL}/dispositivo`);
        const data = await res.json();
        setDispositivos(data);
      } catch (error) {
        console.error("Error al cargar dispositivos:", error);
      }
    };
    fetchDispositivos();
  }, []);

  // 2️⃣ Cargar marcas cuando cambia dispositivo
  useEffect(() => {
    if (!dispositivo) return;

    const fetchMarcas = async () => {
      try {
        const res = await fetch(
          `${API_URL}/marca/dispositivo/${dispositivo}`
        );
        const data = await res.json();
        setMarcas(data);
      } catch (error) {
        console.error("Error al cargar marcas:", error);
      }
    };

    fetchMarcas();

    // Reiniciar dependencias
    setMarca("");
    setModelo("");
    setModelos([]);
  }, [dispositivo]);

  // 3️⃣ Cargar modelos cuando cambia marca
  useEffect(() => {
    if (!marca) return;

    const fetchModelos = async () => {
      try {
        const res = await fetch(`${API_URL}/modelo/marca/${marca}`);
        const data = await res.json();
        setModelos(data);
      } catch (error) {
        console.error("Error al cargar modelos:", error);
      }
    };

    fetchModelos();
    setModelo("");
  }, [marca]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        usuarioAgenciaId: user.usuarioAgenciaId,
        dispositivoId: parseInt(dispositivo),
        marcaId: parseInt(marca),
        modeloId: parseInt(modelo),
        entrada: parseFloat(entrada) || 0,
        alcance: parseFloat(alcance) || 0,
        origen,
        obsequios,
        activo: true,
      };

      const res = await fetch(`${API_URL}/venta`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: data.message || "Error al registrar la venta",
        });
        return;
      }

      // 🟢 ÉXITO
      await Swal.fire({
        icon: "success",
        title: "Venta creada 🎉",
        text: "La venta fue registrada correctamente",
        confirmButtonColor: "#2563eb",
      });

      // 🔄 LIMPIAR FORMULARIO
      setDispositivo("");
      setMarca("");
      setModelo("");
      setEntrada(0);
      setAlcance(0);
      setOrigen("vfd");
      setObsequios("cds");
      setMarcas([]);
      setModelos([]);
    } catch (error) {
      console.error("Error al enviar venta:", error);

      Swal.fire({
        icon: "error",
        title: "Error inesperado",
        text: "No se pudo enviar la venta. Revisa la consola.",
      });
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto mt-8 p-6 bg-white rounded-xl shadow-lg border">
      <h2 className="text-2xl font-bold text-center mb-6">
        Gestiona tu Venta 🛒
      </h2>

      <form onSubmit={handleSubmit}>
        {/* DISPOSITIVO */}
        <div className="mb-4">
          <label className="block mb-1 font-medium">Dispositivo</label>
          <select
            value={dispositivo}
            onChange={(e) => setDispositivo(e.target.value)}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Selecciona un dispositivo</option>
            {dispositivos.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nombre.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* MARCA */}
        {marcas.length > 0 && (
          <div className="mb-4 animate-fadeIn">
            <label className="block mb-1 font-medium">Marca</label>
            <select
              value={marca}
              onChange={(e) => setMarca(e.target.value)}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Selecciona una marca</option>
              {marcas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* MODELO */}
        {modelos.length > 0 && (
          <div className="mb-4 animate-fadeIn">
            <label className="block mb-1 font-medium">Modelo</label>
            <select
              value={modelo}
              onChange={(e) => setModelo(e.target.value)}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Selecciona un modelo</option>
              {modelos.map((mod) => (
                <option key={mod.id} value={mod.id}>
                  {mod.nombre}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* CAMPOS EXTRA */}
        {modelo && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <label className="block mb-1 font-medium">Entrada</label>
              <input
                type="number"
                step="0.01"
                value={entrada}
                onChange={(e) => setEntrada(e.target.value)}
                className="w-full p-3 border rounded-lg"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block mb-1 font-medium">Alcance</label>
              <input
                type="number"
                step="0.01"
                value={alcance}
                onChange={(e) => setAlcance(e.target.value)}
                className="w-full p-3 border rounded-lg"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block mb-1 font-medium">Origen</label>
              <input
                type="text"
                value={origen}
                onChange={(e) => setOrigen(e.target.value)}
                className="w-full p-3 border rounded-lg"
                placeholder="Origen del producto"
                required
              />
            </div>

            <div>
              <label className="block mb-1 font-medium">Obsequios</label>
              <input
                type="text"
                value={obsequios}
                onChange={(e) => setObsequios(e.target.value)}
                className="w-full p-3 border rounded-lg"
                placeholder="Obsequios incluidos"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 mt-4"
            >
              Enviar Formulario
            </button>
          </div>
        )}

        {/* RESUMEN */}
        {modelo && (
          <div className="p-4 mt-4 bg-blue-50 border border-blue-300 rounded-lg animate-fadeIn">
            <h3 className="font-semibold mb-2">Resumen Seleccionado</h3>
            <p>
              📌 <b>Dispositivo:</b>{" "}
              {dispositivos.find((d) => d.id === parseInt(dispositivo))?.nombre}
            </p>
            <p>
              📌 <b>Marca:</b>{" "}
              {marcas.find((m) => m.id === parseInt(marca))?.nombre}
            </p>
            <p>
              📌 <b>Modelo:</b>{" "}
              {modelos.find((m) => m.id === parseInt(modelo))?.nombre}
            </p>
            <p>
              📌 <b>Entrada:</b> {entrada}
            </p>
            <p>
              📌 <b>Alcance:</b> {alcance}
            </p>
            <p>
              📌 <b>Origen:</b> {origen}
            </p>
            <p>
              📌 <b>Obsequios:</b> {obsequios}
            </p>
          </div>
        )}
      </form>
    </div>
  );
}
