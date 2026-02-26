'use client';
import { jwtDecode } from "jwt-decode"
import Cookies from "js-cookie";
import { useEffect, useState } from "react";
import { Token } from "@/app/lib/interfaces/token";
import toast, { Toaster } from "react-hot-toast";
import DashboardAdmin from "./components/dashboardAdmin";
import DashboardTeacher from "./components/dashboardTeacher"; 
import DashboardStudent from "./components/dashboardStudent";
import DashboardATM from "./components/dashboardATM";

export default function Dashboard() {
  const [tokenDecoded, setToken] = useState<Token | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [role, setRole] = useState('');
  const [Loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = '/logo.png';
    img.onload = () => {
      setLoaded(true);
    };
  }, []);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return; // No ejecutar hasta que el componente esté montado
    
    const accesToken = Cookies.get('accesToken');
    
    if (accesToken) {
      try {
        const decoded = jwtDecode<Token>(accesToken);
        setToken(decoded);
        setRole(decoded.role as string);
        if (decoded.gender === 'male') toast.success(`Bienvenido ${decoded.userName}`);
        if (decoded.gender === 'female') toast.success(`Bienvenida ${decoded.userName}`);
        
      } catch (error) {
        return;
      }
    } else {
      toast.error('No hay sesión activa');
    }
  }, [isMounted]); 



  return (
    <>
      <Toaster position="top-right" />
      {/* Loader que se muestra mientras carga el logo */}
      {!Loaded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black">
          <div className="relative">
            {/* Animación de carga */}
            <div className="absolute inset-0 rounded-full animate-ping">
              <div className="w-24 h-24 rounded-full bg-white/20" />
            </div>

            {/* Logo con animación de aparición - AHORA NO ARRASTRABLE */}
            <div className="relative animate-pulse">
              <img
                src="/logo.png"
                alt="Cargando..."
                className="w-24 h-24 object-contain opacity-80 select-none pointer-events-none"
                draggable="false"
                onDragStart={(e) => e.preventDefault()}
              />
            </div>

            {/* Texto de carga con animación */}
            <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
              <p className="text-white/80 text-sm font-light tracking-wider animate-pulse select-none">
                Cargando Instituto Bíblico...
              </p>
            </div>
          </div>
        </div>
      )}
      {role === 'admin' && <DashboardAdmin tokenDecoded={tokenDecoded} />}
      {role === 'teacher' && <DashboardTeacher tokenDecoded={tokenDecoded}/>}
      {role === 'student' && <DashboardStudent tokenDecoded={tokenDecoded}/>}
      {role === 'atm' && <DashboardATM  tokenDecoded={tokenDecoded}/>}
    </>
  );
}