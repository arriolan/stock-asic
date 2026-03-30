import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Firebase
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  doc,
} from "firebase/firestore";

// REEMPLAZAR con tu config de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDmsETd-dhHnh5T9cG6yXw0KrcukTOYDE0",
  authDomain: "base-stock-asic.firebaseapp.com",
  projectId: "base-stock-asic",
  storageBucket: "base-stock-asic.firebasestorage.app",
  messagingSenderId: "798162036751",
  appId: "1:798162036751:web:31740891258fbda99b5b7a",
  measurementId: "G-4Y3EVJFRL6",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function App() {
  const [data, setData] = useState([]);
  const [form, setForm] = useState({
    tecnico: "",
    modelo: "",
    serial: "",
  });

  // Escucha en tiempo real
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "reparaciones"), (snapshot) => {
      const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setData(docs);
    });

    return () => unsub();
  }, []);

  const agregar = async () => {
    if (!form.tecnico || !form.modelo || !form.serial) return;

    await addDoc(collection(db, "reparaciones"), {
      ...form,
      estado: "testeando",
      fecha: new Date().toLocaleDateString(),
    });

    setForm({ tecnico: "", modelo: "", serial: "" });
  };

  const cambiarEstado = async (id, estadoActual) => {
    const ref = doc(db, "reparaciones", id);

    await updateDoc(ref, {
      estado: estadoActual === "testeando" ? "reparado" : "testeando",
    });
  };

  return (
    <div className="p-3 max-w-5xl mx-auto">
      <h1 className="text-xl md:text-2xl font-bold mb-4 text-center">
        Control Reparación ASIC
      </h1>

      {/* FORM */}
      <Card className="mb-4">
        <CardContent className="p-3 grid gap-2 grid-cols-1 md:grid-cols-4">
          <Input
            placeholder="Técnico"
            value={form.tecnico}
            onChange={(e) => setForm({ ...form, tecnico: e.target.value })}
          />
          <Input
            placeholder="Modelo"
            value={form.modelo}
            onChange={(e) => setForm({ ...form, modelo: e.target.value })}
          />
          <Input
            placeholder="Serial (escaneo)"
            value={form.serial}
            onChange={(e) => setForm({ ...form, serial: e.target.value })}
          />
          <Button onClick={agregar}>Agregar</Button>
        </CardContent>
      </Card>

      {/* LISTA */}
      <div className="grid gap-2">
        {data.map((item) => (
          <Card key={item.id}>
            <CardContent className="p-3 flex flex-col md:flex-row md:justify-between gap-2">
              <div className="text-sm md:text-base">
                <p><strong>Técnico:</strong> {item.tecnico}</p>
                <p><strong>Modelo:</strong> {item.modelo}</p>
                <p><strong>Serial:</strong> {item.serial}</p>
                <p><strong>Fecha:</strong> {item.fecha}</p>
              </div>

              <div className="flex flex-col gap-2 items-start md:items-end">
                <span
                  className={`px-3 py-1 rounded-full text-white text-sm ${
                    item.estado === "testeando"
                      ? "bg-yellow-500"
                      : "bg-green-600"
                  }`}
                >
                  {item.estado}
                </span>

                <Button
                  onClick={() => cambiarEstado(item.id, item.estado)}
                  className="w-full md:w-auto"
                >
                  Cambiar estado
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}