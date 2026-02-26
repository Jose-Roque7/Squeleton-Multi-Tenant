'use client';

import React, { useState, useEffect } from 'react';
import { Token } from "@/app/lib/interfaces/token";
import {
  User, BookOpen, GraduationCap, Calendar, Clock,
  Settings, LogOut, Menu, X, LayoutDashboard,
  CreditCard, FileText, Bell, ChevronRight, Download,
  Edit, Mail, Phone, MapPin, Award, TrendingUp,
  CheckCircle, AlertCircle, XCircle, HelpCircle,
  Moon, Sun, Printer, Share2, Star, Heart,
  Video, Users, MessageCircle, FileCheck
} from 'lucide-react';
import Cookies from "js-cookie";

interface DashboardStudentProps {
  tokenDecoded: Token | null;
}

// Tipos de datos para el estudiante
interface StudentInfo {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  dni: string;
  telefono: string;
  direccion: string;
  fechaNacimiento: string;
  foto?: string;
}

interface CursoInscrito {
  id: string;
  nombre: string;
  codigo: string;
  nivel: string;
  profesor: string;
  horario: string;
  aula: string;
  dias: string[];
  horaInicio: string;
  horaFin: string;
  progreso: number;
  calificacion?: number;
  asistencias: number;
  totalClases: number;
  proximaClase: string;
  estado: 'activo' | 'completado' | 'pendiente';
}

interface PagoRealizado {
  id: string;
  fecha: string;
  concepto: string;
  monto: number;
  metodoPago: string;
  comprobante: string;
  estado: 'pagado' | 'pendiente' | 'vencido';
  periodo: string;
}

interface Notificacion {
  id: string;
  tipo: 'info' | 'success' | 'warning' | 'error';
  titulo: string;
  mensaje: string;
  fecha: string;
  leida: boolean;
}

interface Tarea {
  id: string;
  curso: string;
  titulo: string;
  descripcion: string;
  fechaEntrega: string;
  horaEntrega: string;
  tipo: 'tarea' | 'examen' | 'proyecto';
  estado: 'pendiente' | 'entregado' | 'calificado';
  calificacion?: number;
}

interface Material {
  id: string;
  curso: string;
  titulo: string;
  tipo: 'pdf' | 'video' | 'presentacion' | 'documento';
  fechaSubida: string;
  tamaño: string;
  url: string;
}

export default function DashboardStudent({ tokenDecoded }: DashboardStudentProps) {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [currentModule, setCurrentModule] = useState<string>('inicio');
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Datos del estudiante (simulados)
  const studentInfo: StudentInfo = {
    id: '1',
    nombre: tokenDecoded?.userName?.split(' ')[0] || 'Juan',
    apellido: tokenDecoded?.userName?.split(' ')[1] || 'Pérez',
    email: tokenDecoded?.user || 'juan.perez@estudiante.edu',
    dni: '12345678A',
    telefono: '+54 11 1234-5678',
    direccion: 'Av. Principal 123, Ciudad',
    fechaNacimiento: '2005-03-15'
  };

  // Datos de ejemplo
  const [cursosInscritos, setCursosInscritos] = useState<CursoInscrito[]>([
    {
      id: '1',
      nombre: 'Matemáticas Avanzadas',
      codigo: 'MAT-101',
      nivel: 'Secundaria',
      profesor: 'Dr. Carlos López',
      horario: 'Lunes y Miércoles 10:00 - 12:00',
      aula: 'A-101',
      dias: ['Lunes', 'Miércoles'],
      horaInicio: '10:00',
      horaFin: '12:00',
      progreso: 75,
      calificacion: 8.5,
      asistencias: 18,
      totalClases: 24,
      proximaClase: '2024-02-26',
      estado: 'activo'
    },
    {
      id: '2',
      nombre: 'Literatura Española',
      codigo: 'LIT-201',
      nivel: 'Secundaria',
      profesor: 'Lic. Ana García',
      horario: 'Martes y Jueves 14:00 - 16:00',
      aula: 'B-203',
      dias: ['Martes', 'Jueves'],
      horaInicio: '14:00',
      horaFin: '16:00',
      progreso: 60,
      calificacion: 9.0,
      asistencias: 14,
      totalClases: 24,
      proximaClase: '2024-02-27',
      estado: 'activo'
    },
    {
      id: '3',
      nombre: 'Física Básica',
      codigo: 'FIS-101',
      nivel: 'Secundaria',
      profesor: 'Dr. Roberto Martínez',
      horario: 'Viernes 15:00 - 18:00',
      aula: 'C-105',
      dias: ['Viernes'],
      horaInicio: '15:00',
      horaFin: '18:00',
      progreso: 30,
      asistencias: 7,
      totalClases: 24,
      proximaClase: '2024-03-01',
      estado: 'activo'
    }
  ]);

  const [pagosRealizados, setPagosRealizados] = useState<PagoRealizado[]>([
    {
      id: '1',
      fecha: '2024-02-15',
      concepto: 'Matrícula 2024',
      monto: 500,
      metodoPago: 'Tarjeta de Crédito',
      comprobante: 'REC-2024-001',
      estado: 'pagado',
      periodo: 'Anual'
    },
    {
      id: '2',
      fecha: '2024-02-10',
      concepto: 'Mensualidad Febrero',
      monto: 300,
      metodoPago: 'Transferencia',
      comprobante: 'REC-2024-002',
      estado: 'pagado',
      periodo: 'Febrero 2024'
    },
    {
      id: '3',
      fecha: '2024-01-15',
      concepto: 'Mensualidad Enero',
      monto: 300,
      metodoPago: 'Efectivo',
      comprobante: 'REC-2024-003',
      estado: 'pagado',
      periodo: 'Enero 2024'
    }
  ]);

  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([
    {
      id: '1',
      tipo: 'info',
      titulo: 'Próxima clase',
      mensaje: 'Mañana tienes clase de Matemáticas a las 10:00',
      fecha: '2024-02-25',
      leida: false
    },
    {
      id: '2',
      tipo: 'warning',
      titulo: 'Tarea pendiente',
      mensaje: 'Entregar trabajo práctico de Literatura antes del viernes',
      fecha: '2024-02-24',
      leida: false
    },
    {
      id: '3',
      tipo: 'success',
      titulo: 'Pago confirmado',
      mensaje: 'Tu pago de mensualidad ha sido procesado',
      fecha: '2024-02-20',
      leida: true
    }
  ]);

  const [tareasPendientes, setTareasPendientes] = useState<Tarea[]>([
    {
      id: '1',
      curso: 'Matemáticas Avanzadas',
      titulo: 'Ejercicios de Cálculo',
      descripcion: 'Resolver los ejercicios del capítulo 5: derivadas e integrales',
      fechaEntrega: '2024-02-28',
      horaEntrega: '23:59',
      tipo: 'tarea',
      estado: 'pendiente'
    },
    {
      id: '2',
      curso: 'Literatura Española',
      titulo: 'Análisis literario',
      descripcion: 'Realizar un análisis de "Don Quijote de la Mancha" - Capítulos 1-5',
      fechaEntrega: '2024-03-01',
      horaEntrega: '18:00',
      tipo: 'proyecto',
      estado: 'pendiente'
    },
    {
      id: '3',
      curso: 'Física Básica',
      titulo: 'Examen parcial',
      descripcion: 'Temas: cinemática y dinámica',
      fechaEntrega: '2024-03-05',
      horaEntrega: '15:00',
      tipo: 'examen',
      estado: 'pendiente',
      calificacion: 0
    }
  ]);

  const [materiales, setMateriales] = useState<Material[]>([
    {
      id: '1',
      curso: 'Matemáticas Avanzadas',
      titulo: 'Guía de ejercicios - Derivadas',
      tipo: 'pdf',
      fechaSubida: '2024-02-20',
      tamaño: '2.5 MB',
      url: '#'
    },
    {
      id: '2',
      curso: 'Literatura Española',
      titulo: 'Presentación - El Quijote',
      tipo: 'presentacion',
      fechaSubida: '2024-02-18',
      tamaño: '5.1 MB',
      url: '#'
    },
    {
      id: '3',
      curso: 'Física Básica',
      titulo: 'Video explicativo - Leyes de Newton',
      tipo: 'video',
      fechaSubida: '2024-02-15',
      tamaño: '15 MB',
      url: '#'
    }
  ]);

  // Estadísticas del estudiante
  const stats = {
    cursosActivos: cursosInscritos.filter(c => c.estado === 'activo').length,
    progresoPromedio: Math.round(cursosInscritos.reduce((acc, c) => acc + c.progreso, 0) / cursosInscritos.length),
    promedioCalificaciones: (cursosInscritos.reduce((acc, c) => acc + (c.calificacion || 0), 0) / cursosInscritos.filter(c => c.calificacion).length).toFixed(1),
    asistenciasPromedio: Math.round(cursosInscritos.reduce((acc, c) => acc + (c.asistencias / c.totalClases * 100), 0) / cursosInscritos.length),
    totalPagado: pagosRealizados.reduce((acc, p) => acc + p.monto, 0),
    tareasPendientes: tareasPendientes.filter(t => t.estado === 'pendiente').length,
    notificacionesNoLeidas: notificaciones.filter(n => !n.leida).length
  };

  // Detectar móvil
  useEffect(() => {
    const checkMobile = (): void => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentModule]);

  const handleLogout = () => {
    Cookies.remove('accesToken');
    window.location.reload();
  };

  const marcarNotificacionLeida = (id: string) => {
    setNotificaciones(notificaciones.map(n => 
      n.id === id ? { ...n, leida: true } : n
    ));
  };

  const marcarTareaEntregada = (id: string) => {
    setTareasPendientes(tareasPendientes.map(t =>
      t.id === id ? { ...t, estado: 'entregado' } : t
    ));
  };

  const getTipoNotificacionColor = (tipo: string) => {
    const colores = {
      info: 'bg-blue-100 text-blue-600',
      success: 'bg-green-100 text-green-600',
      warning: 'bg-yellow-100 text-yellow-600',
      error: 'bg-red-100 text-red-600'
    };
    return colores[tipo as keyof typeof colores] || 'bg-gray-100 text-gray-600';
  };

  const getTipoMaterialIcon = (tipo: string) => {
    const iconos = {
      pdf: FileText,
      video: Video,
      presentacion: FileCheck,
      documento: FileText
    };
    return iconos[tipo as keyof typeof iconos] || FileText;
  };

  const getDiaSemana = (fecha: string) => {
    const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return dias[new Date(fecha).getDay()];
  };

  // Módulos disponibles para estudiante
  const modules = [
    { id: 'inicio', name: 'Inicio', icon: LayoutDashboard },
    { id: 'cursos', name: 'Mis Cursos', icon: BookOpen },
    { id: 'tareas', name: 'Tareas', icon: FileCheck },
    { id: 'pagos', name: 'Mis Pagos', icon: CreditCard },
    { id: 'materiales', name: 'Materiales', icon: Download },
    { id: 'calendario', name: 'Calendario', icon: Calendar },
    { id: 'perfil', name: 'Mi Perfil', icon: User },
    { id: 'soporte', name: 'Soporte', icon: HelpCircle },
  ];

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
      {/* Header móvil */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">Portal Estudiante</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button className="p-2 relative">
              <Bell className="w-5 h-5 text-gray-700" />
              {stats.notificacionesNoLeidas > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 active:bg-gray-100 rounded-lg touch-manipulation"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Menú móvil */}
      {mobileMenuOpen && (
        <>
          <div 
            className="md:hidden fixed inset-0 bg-black/50 z-50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-lg font-bold text-blue-700">
                      {studentInfo.nombre.charAt(0)}{studentInfo.apellido.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{studentInfo.nombre} {studentInfo.apellido}</p>
                    <p className="text-sm text-gray-500">Estudiante</p>
                  </div>
                </div>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 active:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {modules.map((module) => {
                  const Icon = module.icon;
                  const isActive = currentModule === module.id;
                  return (
                    <button
                      key={module.id}
                      onClick={() => {
                        setCurrentModule(module.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-base ${
                        isActive 
                          ? 'bg-blue-50 text-blue-700 font-medium' 
                          : 'text-gray-700 active:bg-gray-50'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-500'}`} />
                      <span>{module.name}</span>
                    </button>
                  );
                })}
                <button onClick={handleLogout} className="w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-base text-red-600 active:bg-red-50"> 
                  <LogOut className="w-5 h-5" />
                  <span>Cerrar sesión</span>
                </button>
              </nav>
            </div>
          </div>
        </>
      )}

      {/* Sidebar escritorio */}
      <aside className={`fixed top-0 left-0 h-full bg-white border-r border-gray-200 transition-all duration-300 hidden md:block ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-5 border-b border-gray-200 h-16 flex items-center">
          <div className={`flex items-center ${sidebarOpen ? 'space-x-2' : 'justify-center w-full'}`}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            {sidebarOpen && <span className="text-lg font-bold text-gray-900">Portal Estudiante</span>}
          </div>
        </div>

        <div className="p-4 border-b border-gray-200">
          <div className={`flex items-center ${sidebarOpen ? 'space-x-3' : 'justify-center'}`}>
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center border-2 border-blue-200 flex-shrink-0">
              <span className="text-sm font-bold text-blue-700">
                {studentInfo.nombre.charAt(0)}{studentInfo.apellido.charAt(0)}
              </span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{studentInfo.nombre} {studentInfo.apellido}</p>
                <p className="text-xs text-gray-600 mt-0.5">Estudiante</p>
              </div>
            )}
          </div>
        </div>

        <nav className="py-4">
          {modules.map((module) => {
            const Icon = module.icon;
            const isActive = currentModule === module.id;
            return (
              <button
                key={module.id}
                onClick={() => setCurrentModule(module.id)}
                className={`w-full flex items-center px-4 py-3 text-sm transition-colors ${
                  isActive 
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600 font-semibold' 
                    : 'text-gray-700 hover:bg-gray-50'
                } ${!sidebarOpen && 'justify-center'}`}
              >
                <Icon className={`w-5 h-5 ${sidebarOpen ? 'mr-3' : ''} ${isActive ? 'text-blue-600' : 'text-gray-500'}`} />
                {sidebarOpen && module.name}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`w-full flex items-center text-sm text-gray-700 hover:bg-gray-50 p-2 rounded-lg transition-colors mb-2 ${!sidebarOpen && 'justify-center'}`}
          >
            {darkMode ? <Sun className={`w-5 h-5 ${sidebarOpen ? 'mr-3' : ''}`} /> : <Moon className={`w-5 h-5 ${sidebarOpen ? 'mr-3' : ''}`} />}
            {sidebarOpen && (darkMode ? 'Modo Claro' : 'Modo Oscuro')}
          </button>
          <button onClick={handleLogout} className={`w-full flex items-center text-sm text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors ${!sidebarOpen && 'justify-center'}`}>
            <LogOut className={`w-5 h-5 ${sidebarOpen ? 'mr-3' : ''}`} />
            {sidebarOpen && 'Cerrar sesión'}
          </button>
        </div>
      </aside>

      {/* Contenido principal */}
      <div className={`min-h-screen transition-all duration-300 ${!isMobile ? (sidebarOpen ? 'md:ml-64' : 'md:ml-20') : ''}`}>
        {/* Header escritorio */}
        {!isMobile && (
          <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors hidden md:block">
              <Menu className="w-5 h-5 text-gray-700" />
            </button>
            
            <div className="flex-1 max-w-md mx-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar cursos, tareas, materiales..."
                  className="w-full pl-4 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
                <Bell className="w-5 h-5 text-gray-700" />
                {stats.notificacionesNoLeidas > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">{studentInfo.nombre} {studentInfo.apellido}</span>
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-blue-700">
                    {studentInfo.nombre.charAt(0)}{studentInfo.apellido.charAt(0)}
                  </span>
                </div>
              </div>
            </div>
          </header>
        )}

        {/* Contenido principal */}
        <main className={`p-4 md:p-6 ${isMobile ? 'pt-16' : ''}`}>
          {/* Inicio / Dashboard */}
          {currentModule === 'inicio' && (
            <div className="space-y-6">
              {/* Bienvenida */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white">
                <h1 className="text-2xl md:text-3xl font-bold mb-2">
                  ¡Bienvenido, {studentInfo.nombre}!
                </h1>
                <p className="text-blue-100">
                  {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>

              {/* Tarjetas de estadísticas */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500">Cursos Activos</p>
                    <BookOpen className="w-4 h-4 text-blue-500" />
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.cursosActivos}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500">Progreso Promedio</p>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.progresoPromedio}%</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500">Promedio General</p>
                    <Award className="w-4 h-4 text-yellow-500" />
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.promedioCalificaciones}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500">Asistencia</p>
                    <Users className="w-4 h-4 text-purple-500" />
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.asistenciasPromedio}%</p>
                </div>
              </div>

              {/* Próximas clases y tareas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Próximas clases */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                  <h2 className="font-semibold text-gray-900 mb-4">Próximas Clases</h2>
                  <div className="space-y-3">
                    {cursosInscritos.map(curso => (
                      <div key={curso.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Calendar className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{curso.nombre}</p>
                            <p className="text-xs text-gray-500">
                              {getDiaSemana(curso.proximaClase)} - {curso.horaInicio} a {curso.horaFin}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                          {curso.dias[0]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tareas pendientes */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                  <h2 className="font-semibold text-gray-900 mb-4">Tareas Pendientes</h2>
                  <div className="space-y-3">
                    {tareasPendientes.filter(t => t.estado === 'pendiente').slice(0, 3).map(tarea => (
                      <div key={tarea.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            tarea.tipo === 'examen' ? 'bg-red-100' : 
                            tarea.tipo === 'proyecto' ? 'bg-purple-100' : 'bg-yellow-100'
                          }`}>
                            <FileCheck className={`w-4 h-4 ${
                              tarea.tipo === 'examen' ? 'text-red-600' : 
                              tarea.tipo === 'proyecto' ? 'text-purple-600' : 'text-yellow-600'
                            }`} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{tarea.titulo}</p>
                            <p className="text-xs text-gray-500">{tarea.curso} - Entrega: {tarea.fechaEntrega}</p>
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          tarea.tipo === 'examen' ? 'bg-red-100 text-red-700' : 
                          tarea.tipo === 'proyecto' ? 'bg-purple-100 text-purple-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {tarea.tipo}
                        </span>
                      </div>
                    ))}
                  </div>
                  {tareasPendientes.filter(t => t.estado === 'pendiente').length > 3 && (
                    <button className="w-full mt-3 text-sm text-blue-600 hover:text-blue-700">
                      Ver todas las tareas
                    </button>
                  )}
                </div>
              </div>

              {/* Notificaciones recientes */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <h2 className="font-semibold text-gray-900 mb-4">Notificaciones</h2>
                <div className="space-y-3">
                  {notificaciones.filter(n => !n.leida).map(notif => (
                    <div key={notif.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getTipoNotificacionColor(notif.tipo)}`}>
                        {notif.tipo === 'info' && <Bell className="w-4 h-4" />}
                        {notif.tipo === 'success' && <CheckCircle className="w-4 h-4" />}
                        {notif.tipo === 'warning' && <AlertCircle className="w-4 h-4" />}
                        {notif.tipo === 'error' && <XCircle className="w-4 h-4" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{notif.titulo}</p>
                        <p className="text-sm text-gray-600">{notif.mensaje}</p>
                        <p className="text-xs text-gray-400 mt-1">{notif.fecha}</p>
                      </div>
                      <button 
                        onClick={() => marcarNotificacionLeida(notif.id)}
                        className="text-xs text-blue-600 hover:text-blue-700"
                      >
                        Marcar leída
                      </button>
                    </div>
                  ))}
                  {notificaciones.filter(n => !n.leida).length === 0 && (
                    <p className="text-center text-gray-500 py-4">No tienes notificaciones nuevas</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Mis Cursos */}
          {currentModule === 'cursos' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Mis Cursos</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cursosInscritos.map(curso => (
                  <div key={curso.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                    <div className="h-2 bg-gradient-to-r from-blue-500 to-blue-600"></div>
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-semibold text-lg text-gray-900">{curso.nombre}</h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          curso.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {curso.estado}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">Código: {curso.codigo}</p>
                      <p className="text-sm text-gray-600 mb-2">Profesor: {curso.profesor}</p>
                      <p className="text-sm text-gray-600 mb-3">Horario: {curso.horario}</p>
                      
                      {/* Barra de progreso */}
                      <div className="mb-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600">Progreso</span>
                          <span className="font-medium">{curso.progreso}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-600 rounded-full" 
                            style={{ width: `${curso.progreso}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      {/* Estadísticas del curso */}
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        <div className="bg-gray-50 p-2 rounded-lg text-center">
                          <p className="text-xs text-gray-500">Asistencia</p>
                          <p className="font-medium">{curso.asistencias}/{curso.totalClases}</p>
                        </div>
                        {curso.calificacion && (
                          <div className="bg-gray-50 p-2 rounded-lg text-center">
                            <p className="text-xs text-gray-500">Calificación</p>
                            <p className="font-medium text-blue-600">{curso.calificacion}</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-2 mt-3">
                        <button className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
                          Ver detalles
                        </button>
                        <button className="px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50">
                          Materiales
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tareas */}
          {currentModule === 'tareas' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Tareas y Evaluaciones</h1>
              
              {/* Filtros */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-wrap gap-3">
                <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>Todos los cursos</option>
                  {cursosInscritos.map(c => (
                    <option key={c.id}>{c.nombre}</option>
                  ))}
                </select>
                <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>Todos los tipos</option>
                  <option>Tareas</option>
                  <option>Exámenes</option>
                  <option>Proyectos</option>
                </select>
                <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>Todos los estados</option>
                  <option>Pendientes</option>
                  <option>Entregados</option>
                  <option>Calificados</option>
                </select>
              </div>

              {/* Lista de tareas */}
              <div className="space-y-4">
                {tareasPendientes.map(tarea => (
                  <div key={tarea.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            tarea.tipo === 'examen' ? 'bg-red-100' : 
                            tarea.tipo === 'proyecto' ? 'bg-purple-100' : 'bg-yellow-100'
                          }`}>
                            <FileCheck className={`w-5 h-5 ${
                              tarea.tipo === 'examen' ? 'text-red-600' : 
                              tarea.tipo === 'proyecto' ? 'text-purple-600' : 'text-yellow-600'
                            }`} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{tarea.titulo}</h3>
                            <p className="text-sm text-gray-600">{tarea.curso}</p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2 ml-13">{tarea.descripcion}</p>
                        
                        <div className="flex flex-wrap gap-4 mt-3 ml-13">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">Entrega: {tarea.fechaEntrega}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">Hora: {tarea.horaEntrega}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3 mt-3 md:mt-0">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                          tarea.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                          tarea.estado === 'entregado' ? 'bg-blue-100 text-blue-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {tarea.estado}
                        </span>
                        {tarea.estado === 'pendiente' && (
                          <button 
                            onClick={() => marcarTareaEntregada(tarea.id)}
                            className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                          >
                            Entregar
                          </button>
                        )}
                        {tarea.calificacion && tarea.calificacion > 0 && (
                          <span className="text-sm font-bold text-blue-600">{tarea.calificacion}/10</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mis Pagos */}
          {currentModule === 'pagos' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Mis Pagos</h1>
              
              {/* Resumen de pagos */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-sm text-gray-500 mb-1">Total Pagado</p>
                  <p className="text-2xl font-bold text-gray-900">${stats.totalPagado}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-sm text-gray-500 mb-1">Próximo Pago</p>
                  <p className="text-2xl font-bold text-gray-900">$300</p>
                  <p className="text-xs text-gray-500">Vence: 15/03/2024</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-sm text-gray-500 mb-1">Estado de Cuenta</p>
                  <p className="text-2xl font-bold text-green-600">Al día</p>
                </div>
              </div>

              {/* Historial de pagos */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <h2 className="font-semibold text-gray-900">Historial de Pagos</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Fecha</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Concepto</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Período</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Monto</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Método</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Estado</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Comprobante</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {pagosRealizados.map(pago => (
                        <tr key={pago.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-700">{pago.fecha}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{pago.concepto}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{pago.periodo}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-gray-900">${pago.monto}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{pago.metodoPago}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                              {pago.estado}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                              Ver
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Materiales */}
          {currentModule === 'materiales' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Materiales de Estudio</h1>
              
              {/* Filtros */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-wrap gap-3">
                <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>Todos los cursos</option>
                  {cursosInscritos.map(c => (
                    <option key={c.id}>{c.nombre}</option>
                  ))}
                </select>
                <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>Todos los tipos</option>
                  <option>PDF</option>
                  <option>Video</option>
                  <option>Presentación</option>
                </select>
              </div>

              {/* Lista de materiales */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {materiales.map(material => {
                  const Icon = getTipoMaterialIcon(material.tipo);
                  return (
                    <div key={material.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Icon className="w-5 h-5 text-gray-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{material.titulo}</h3>
                          <p className="text-sm text-gray-600">{material.curso}</p>
                          <div className="flex items-center space-x-3 mt-2 text-xs text-gray-500">
                            <span>{material.fechaSubida}</span>
                            <span>•</span>
                            <span>{material.tamaño}</span>
                            <span>•</span>
                            <span className="capitalize">{material.tipo}</span>
                          </div>
                        </div>
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Calendario */}
          {currentModule === 'calendario' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Calendario Académico</h1>
              
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <div className="grid grid-cols-7 gap-1 mb-4">
                  {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(dia => (
                    <div key={dia} className="text-center text-sm font-medium text-gray-600 py-2">
                      {dia}
                    </div>
                  ))}
                  {Array.from({ length: 35 }).map((_, i) => (
                    <div key={i} className="aspect-square border border-gray-200 rounded-lg p-1 hover:bg-gray-50">
                      <span className="text-sm">{i + 1}</span>
                    </div>
                  ))}
                </div>
                
                {/* Eventos del día */}
                <div className="mt-6">
                  <h3 className="font-medium text-gray-900 mb-3">Eventos de hoy</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3 p-2 bg-blue-50 rounded-lg">
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      <span className="text-sm">Clase de Matemáticas - 10:00 AM</span>
                    </div>
                    <div className="flex items-center space-x-3 p-2 bg-green-50 rounded-lg">
                      <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                      <span className="text-sm">Entrega de tarea - Literatura</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mi Perfil */}
          {currentModule === 'perfil' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Mi Perfil</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Información personal */}
                <div className="md:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Información Personal</h2>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-gray-500">Nombre</label>
                        <p className="text-gray-900 font-medium">{studentInfo.nombre}</p>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500">Apellido</label>
                        <p className="text-gray-900 font-medium">{studentInfo.apellido}</p>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-xs text-gray-500">Email</label>
                      <p className="text-gray-900 font-medium">{studentInfo.email}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-gray-500">DNI</label>
                        <p className="text-gray-900 font-medium">{studentInfo.dni}</p>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500">Teléfono</label>
                        <p className="text-gray-900 font-medium">{studentInfo.telefono}</p>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-xs text-gray-500">Dirección</label>
                      <p className="text-gray-900 font-medium">{studentInfo.direccion}</p>
                    </div>
                    
                    <div>
                      <label className="text-xs text-gray-500">Fecha de Nacimiento</label>
                      <p className="text-gray-900 font-medium">{studentInfo.fechaNacimiento}</p>
                    </div>
                  </div>
                  
                  <button className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Editar Información
                  </button>
                </div>

                {/* Resumen académico */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Resumen Académico</h2>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Cursos inscritos</span>
                      <span className="font-bold">{stats.cursosActivos}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Promedio general</span>
                      <span className="font-bold text-blue-600">{stats.promedioCalificaciones}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Asistencia promedio</span>
                      <span className="font-bold">{stats.asistenciasPromedio}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Tareas pendientes</span>
                      <span className="font-bold text-yellow-600">{stats.tareasPendientes}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Pagos realizados</span>
                      <span className="font-bold">{pagosRealizados.length}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                      Ver historial completo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Soporte */}
          {currentModule === 'soporte' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Centro de Soporte</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Contacto rápido */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Contacto Rápido</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Mail className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium">Email</p>
                        <p className="text-sm text-gray-600">soporte@academia.edu</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Phone className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium">Teléfono</p>
                        <p className="text-sm text-gray-600">+54 11 1234-5678</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <MessageCircle className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="text-sm font-medium">WhatsApp</p>
                        <p className="text-sm text-gray-600">+54 11 8765-4321</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* FAQ */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Preguntas Frecuentes</h2>
                  
                  <div className="space-y-3">
                    <details className="group">
                      <summary className="flex justify-between items-center cursor-pointer list-none">
                        <span className="text-sm font-medium">¿Cómo accedo a mis materiales?</span>
                        <ChevronRight className="w-4 h-4 group-open:rotate-90 transition-transform" />
                      </summary>
                      <p className="text-sm text-gray-600 mt-2">
                        Puedes acceder a todos tus materiales desde la sección "Materiales" en el menú principal.
                      </p>
                    </details>
                    
                    <details className="group">
                      <summary className="flex justify-between items-center cursor-pointer list-none">
                        <span className="text-sm font-medium">¿Cómo entrego una tarea?</span>
                        <ChevronRight className="w-4 h-4 group-open:rotate-90 transition-transform" />
                      </summary>
                      <p className="text-sm text-gray-600 mt-2">
                        Ve a la sección "Tareas", selecciona la tarea que deseas entregar y haz clic en "Entregar".
                      </p>
                    </details>
                    
                    <details className="group">
                      <summary className="flex justify-between items-center cursor-pointer list-none">
                        <span className="text-sm font-medium">¿Cómo obtengo mi comprobante de pago?</span>
                        <ChevronRight className="w-4 h-4 group-open:rotate-90 transition-transform" />
                      </summary>
                      <p className="text-sm text-gray-600 mt-2">
                        En la sección "Mis Pagos" puedes ver y descargar todos tus comprobantes.
                      </p>
                    </details>
                  </div>
                </div>

                {/* Formulario de contacto */}
                <div className="md:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Enviar Mensaje</h2>
                  
                  <form className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Asunto</label>
                      <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Mensaje</label>
                      <textarea rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
                    </div>
                    
                    <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      Enviar Mensaje
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}