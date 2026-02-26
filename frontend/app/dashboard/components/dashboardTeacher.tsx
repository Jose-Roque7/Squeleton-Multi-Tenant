'use client';

import React, { useState, useEffect } from 'react';
import { Token } from "@/app/lib/interfaces/token";
import {
  User, BookOpen, GraduationCap, Calendar, Clock,
  Settings, LogOut, Menu, X, LayoutDashboard,
  Users, FileText, Bell, ChevronRight, Download,
  Edit, Mail, Phone, Award, TrendingUp,
  CheckCircle, AlertCircle, XCircle, HelpCircle,
  Moon, Sun, Printer, Plus, Filter, Search,
  Video, MessageCircle, FileCheck, UserPlus,
  BarChart3, PieChart, Star, Upload, Trash2,
  Eye, EyeOff, Save, RefreshCw, Copy, Share2
} from 'lucide-react';
import Cookies from "js-cookie";

interface DashboardTeacherProps {
  tokenDecoded: Token | null;
}

// Tipos de datos para el profesor
interface TeacherInfo {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  especialidad: string;
  departamento: string;
  fechaIngreso: string;
  foto?: string;
}

interface CursoAsignado {
  id: string;
  nombre: string;
  codigo: string;
  nivel: string;
  horario: string;
  aula: string;
  dias: string[];
  horaInicio: string;
  horaFin: string;
  estudiantes: number;
  progreso: number;
  estado: 'activo' | 'finalizado' | 'pendiente';
  periodo: string;
}

interface Estudiante {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  dni: string;
  foto?: string;
  asistencias: number;
  totalClases: number;
  calificaciones: {
    cursoId: string;
    nota: number;
    tipo: string;
    fecha: string;
  }[];
  promedio: number;
  estado: 'activo' | 'inactivo';
}

interface Tarea {
  id: string;
  cursoId: string;
  cursoNombre: string;
  titulo: string;
  descripcion: string;
  fechaCreacion: string;
  fechaEntrega: string;
  horaEntrega: string;
  tipo: 'tarea' | 'examen' | 'proyecto';
  archivos?: string[];
  entregas: number;
  totalEstudiantes: number;
  estado: 'activa' | 'finalizada' | 'pendiente';
}

interface EntregaTarea {
  id: string;
  tareaId: string;
  estudianteId: string;
  estudianteNombre: string;
  fechaEntrega: string;
  horaEntrega: string;
  archivos: string[];
  calificacion?: number;
  comentarios?: string;
  estado: 'entregado' | 'calificado' | 'atrasado';
}

interface Asistencia {
  id: string;
  cursoId: string;
  fecha: string;
  estudiantes: {
    estudianteId: string;
    presente: boolean;
    justificado?: boolean;
  }[];
}

interface Material {
  id: string;
  cursoId: string;
  cursoNombre: string;
  titulo: string;
  descripcion: string;
  tipo: 'pdf' | 'video' | 'presentacion' | 'documento' | 'enlace';
  url: string;
  fechaSubida: string;
  tamaño?: string;
  descargas: number;
}

interface Anuncio {
  id: string;
  cursoId?: string;
  titulo: string;
  mensaje: string;
  fecha: string;
  importante: boolean;
}

export default function DashboardTeacher({ tokenDecoded }: DashboardTeacherProps) {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [currentModule, setCurrentModule] = useState<string>('inicio');
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [selectedCurso, setSelectedCurso] = useState<string>('todos');

  // Estados para modales
  const [showNuevaTarea, setShowNuevaTarea] = useState<boolean>(false);
  const [showNuevoMaterial, setShowNuevoMaterial] = useState<boolean>(false);
  const [showNuevoAnuncio, setShowNuevoAnuncio] = useState<boolean>(false);
  const [showTomarAsistencia, setShowTomarAsistencia] = useState<boolean>(false);
  const [showCalificarTarea, setShowCalificarTarea] = useState<boolean>(false);
  const [showDetalleEstudiante, setShowDetalleEstudiante] = useState<boolean>(false);
  const [selectedTarea, setSelectedTarea] = useState<Tarea | null>(null);
  const [selectedEstudiante, setSelectedEstudiante] = useState<Estudiante | null>(null);
  const [selectedCursoAsistencia, setSelectedCursoAsistencia] = useState<CursoAsignado | null>(null);

  // Datos del profesor (simulados)
  const teacherInfo: TeacherInfo = {
    id: '1',
    nombre: tokenDecoded?.userName?.split(' ')[0] || 'Carlos',
    apellido: tokenDecoded?.userName?.split(' ')[1] || 'López',
    email: tokenDecoded?.user || 'carlos.lopez@academia.edu',
    telefono: '+54 11 1234-5678',
    especialidad: 'Matemáticas',
    departamento: 'Ciencias Exactas',
    fechaIngreso: '2020-03-15'
  };

  // Datos de ejemplo
  const [cursosAsignados, setCursosAsignados] = useState<CursoAsignado[]>([
    {
      id: '1',
      nombre: 'Matemáticas Avanzadas',
      codigo: 'MAT-101',
      nivel: 'Secundaria',
      horario: 'Lunes y Miércoles 10:00 - 12:00',
      aula: 'A-101',
      dias: ['Lunes', 'Miércoles'],
      horaInicio: '10:00',
      horaFin: '12:00',
      estudiantes: 25,
      progreso: 75,
      estado: 'activo',
      periodo: '2024-1'
    },
    {
      id: '2',
      nombre: 'Cálculo Diferencial',
      codigo: 'MAT-201',
      nivel: 'Superior',
      horario: 'Martes y Jueves 14:00 - 16:00',
      aula: 'B-203',
      dias: ['Martes', 'Jueves'],
      horaInicio: '14:00',
      horaFin: '16:00',
      estudiantes: 18,
      progreso: 60,
      estado: 'activo',
      periodo: '2024-1'
    },
    {
      id: '3',
      nombre: 'Álgebra Lineal',
      codigo: 'MAT-301',
      nivel: 'Superior',
      horario: 'Viernes 15:00 - 18:00',
      aula: 'C-105',
      dias: ['Viernes'],
      horaInicio: '15:00',
      horaFin: '18:00',
      estudiantes: 15,
      progreso: 30,
      estado: 'activo',
      periodo: '2024-1'
    }
  ]);

  const [estudiantes, setEstudiantes] = useState<Estudiante[]>([
    {
      id: '1',
      nombre: 'Juan',
      apellido: 'Pérez',
      email: 'juan.perez@email.com',
      dni: '12345678A',
      asistencias: 18,
      totalClases: 24,
      calificaciones: [
        { cursoId: '1', nota: 8.5, tipo: 'examen', fecha: '2024-02-15' },
        { cursoId: '1', nota: 9.0, tipo: 'tarea', fecha: '2024-02-10' }
      ],
      promedio: 8.7,
      estado: 'activo'
    },
    {
      id: '2',
      nombre: 'María',
      apellido: 'González',
      email: 'maria.gonzalez@email.com',
      dni: '87654321B',
      asistencias: 20,
      totalClases: 24,
      calificaciones: [
        { cursoId: '1', nota: 9.5, tipo: 'examen', fecha: '2024-02-15' },
        { cursoId: '1', nota: 9.0, tipo: 'tarea', fecha: '2024-02-10' }
      ],
      promedio: 9.2,
      estado: 'activo'
    },
    {
      id: '3',
      nombre: 'Pedro',
      apellido: 'Ramírez',
      email: 'pedro.ramirez@email.com',
      dni: '56789012C',
      asistencias: 15,
      totalClases: 24,
      calificaciones: [
        { cursoId: '1', nota: 7.0, tipo: 'examen', fecha: '2024-02-15' },
        { cursoId: '1', nota: 7.5, tipo: 'tarea', fecha: '2024-02-10' }
      ],
      promedio: 7.2,
      estado: 'activo'
    }
  ]);

  const [tareas, setTareas] = useState<Tarea[]>([
    {
      id: '1',
      cursoId: '1',
      cursoNombre: 'Matemáticas Avanzadas',
      titulo: 'Ejercicios de Cálculo - Derivadas',
      descripcion: 'Resolver los ejercicios del capítulo 5: derivadas de funciones trigonométricas',
      fechaCreacion: '2024-02-20',
      fechaEntrega: '2024-02-28',
      horaEntrega: '23:59',
      tipo: 'tarea',
      entregas: 18,
      totalEstudiantes: 25,
      estado: 'activa'
    },
    {
      id: '2',
      cursoId: '1',
      cursoNombre: 'Matemáticas Avanzadas',
      titulo: 'Examen Parcial - Integrales',
      descripcion: 'Evaluación de conocimientos sobre integrales definidas e indefinidas',
      fechaCreacion: '2024-02-15',
      fechaEntrega: '2024-03-05',
      horaEntrega: '10:00',
      tipo: 'examen',
      entregas: 0,
      totalEstudiantes: 25,
      estado: 'activa'
    },
    {
      id: '3',
      cursoId: '2',
      cursoNombre: 'Cálculo Diferencial',
      titulo: 'Proyecto: Aplicaciones de derivadas',
      descripcion: 'Desarrollar un proyecto aplicando derivadas en problemas reales',
      fechaCreacion: '2024-02-18',
      fechaEntrega: '2024-03-10',
      horaEntrega: '23:59',
      tipo: 'proyecto',
      entregas: 5,
      totalEstudiantes: 18,
      estado: 'activa'
    }
  ]);

  const [entregas, setEntregas] = useState<EntregaTarea[]>([
    {
      id: '1',
      tareaId: '1',
      estudianteId: '1',
      estudianteNombre: 'Juan Pérez',
      fechaEntrega: '2024-02-25',
      horaEntrega: '15:30',
      archivos: ['ejercicios_derivadas.pdf'],
      estado: 'entregado'
    },
    {
      id: '2',
      tareaId: '1',
      estudianteId: '2',
      estudianteNombre: 'María González',
      fechaEntrega: '2024-02-24',
      horaEntrega: '18:45',
      archivos: ['tarea_derivadas.pdf', 'anexos.pdf'],
      calificacion: 9.5,
      comentarios: 'Excelente trabajo, muy completo',
      estado: 'calificado'
    }
  ]);

  const [materiales, setMateriales] = useState<Material[]>([
    {
      id: '1',
      cursoId: '1',
      cursoNombre: 'Matemáticas Avanzadas',
      titulo: 'Guía de Derivadas',
      descripcion: 'Material de estudio con ejemplos resueltos de derivadas',
      tipo: 'pdf',
      url: '#',
      fechaSubida: '2024-02-15',
      tamaño: '2.5 MB',
      descargas: 45
    },
    {
      id: '2',
      cursoId: '1',
      cursoNombre: 'Matemáticas Avanzadas',
      titulo: 'Video: Introducción a Integrales',
      descripcion: 'Video explicativo sobre conceptos básicos de integrales',
      tipo: 'video',
      url: '#',
      fechaSubida: '2024-02-18',
      tamaño: '15 MB',
      descargas: 32
    }
  ]);

  const [anuncios, setAnuncios] = useState<Anuncio[]>([
    {
      id: '1',
      cursoId: '1',
      titulo: 'Recordatorio: Entrega de tarea',
      mensaje: 'No olviden entregar los ejercicios de derivadas antes del 28/02',
      fecha: '2024-02-25',
      importante: true
    },
    {
      id: '2',
      titulo: 'Suspensión de clases',
      mensaje: 'Las clases del viernes se suspenden por mantenimiento',
      fecha: '2024-02-24',
      importante: true
    }
  ]);

  // Estadísticas del profesor
  const stats = {
    cursosActivos: cursosAsignados.filter(c => c.estado === 'activo').length,
    totalEstudiantes: cursosAsignados.reduce((acc, c) => acc + c.estudiantes, 0),
    tareasPendientes: tareas.filter(t => t.estado === 'activa').length,
    entregasPorCalificar: entregas.filter(e => e.estado === 'entregado').length,
    promedioGeneral: 8.5,
    asistenciasPromedio: 85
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

  const getTipoTareaColor = (tipo: string) => {
    const colores = {
      tarea: 'bg-yellow-100 text-yellow-700',
      examen: 'bg-red-100 text-red-700',
      proyecto: 'bg-purple-100 text-purple-700'
    };
    return colores[tipo as keyof typeof colores] || 'bg-gray-100 text-gray-700';
  };

  const getTipoMaterialIcon = (tipo: string) => {
    const iconos = {
      pdf: FileText,
      video: Video,
      presentacion: FileCheck,
      documento: FileText,
      enlace: 'Link'
    };
    return iconos[tipo as keyof typeof iconos] || FileText;
  };

  // Módulos disponibles para profesor
  const modules = [
    { id: 'inicio', name: 'Inicio', icon: LayoutDashboard },
    { id: 'cursos', name: 'Mis Cursos', icon: BookOpen },
    { id: 'estudiantes', name: 'Estudiantes', icon: Users },
    { id: 'tareas', name: 'Tareas', icon: FileCheck },
    { id: 'asistencia', name: 'Asistencia', icon: Calendar },
    { id: 'materiales', name: 'Materiales', icon: Download },
    { id: 'calificaciones', name: 'Calificaciones', icon: Award },
    { id: 'anuncios', name: 'Anuncios', icon: Bell },
    { id: 'perfil', name: 'Mi Perfil', icon: User },
  ];

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
      {/* Header móvil */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">Portal Profesor</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button className="p-2 relative">
              <Bell className="w-5 h-5 text-gray-700" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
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
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-lg font-bold text-purple-700">
                      {teacherInfo.nombre.charAt(0)}{teacherInfo.apellido.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{teacherInfo.nombre} {teacherInfo.apellido}</p>
                    <p className="text-sm text-gray-500">Profesor - {teacherInfo.especialidad}</p>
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
                          ? 'bg-purple-50 text-purple-700 font-medium' 
                          : 'text-gray-700 active:bg-gray-50'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-purple-600' : 'text-gray-500'}`} />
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
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            {sidebarOpen && <span className="text-lg font-bold text-gray-900">Portal Profesor</span>}
          </div>
        </div>

        <div className="p-4 border-b border-gray-200">
          <div className={`flex items-center ${sidebarOpen ? 'space-x-3' : 'justify-center'}`}>
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center border-2 border-purple-200 flex-shrink-0">
              <span className="text-sm font-bold text-purple-700">
                {teacherInfo.nombre.charAt(0)}{teacherInfo.apellido.charAt(0)}
              </span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">Dr. {teacherInfo.nombre} {teacherInfo.apellido}</p>
                <p className="text-xs text-gray-600 mt-0.5">{teacherInfo.especialidad}</p>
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
                    ? 'bg-purple-50 text-purple-700 border-r-2 border-purple-600 font-semibold' 
                    : 'text-gray-700 hover:bg-gray-50'
                } ${!sidebarOpen && 'justify-center'}`}
              >
                <Icon className={`w-5 h-5 ${sidebarOpen ? 'mr-3' : ''} ${isActive ? 'text-purple-600' : 'text-gray-500'}`} />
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
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Buscar cursos, estudiantes, tareas..."
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
                <Bell className="w-5 h-5 text-gray-700" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Dr. {teacherInfo.nombre} {teacherInfo.apellido}</span>
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-purple-700">
                    {teacherInfo.nombre.charAt(0)}{teacherInfo.apellido.charAt(0)}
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
              <div className="bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl p-6 text-white">
                <h1 className="text-2xl md:text-3xl font-bold mb-2">
                  ¡Bienvenido, Dr. {teacherInfo.nombre}!
                </h1>
                <p className="text-purple-100">
                  {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>

              {/* Tarjetas de estadísticas */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500">Cursos Activos</p>
                    <BookOpen className="w-4 h-4 text-purple-500" />
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.cursosActivos}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500">Estudiantes</p>
                    <Users className="w-4 h-4 text-blue-500" />
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.totalEstudiantes}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500">Tareas Activas</p>
                    <FileCheck className="w-4 h-4 text-green-500" />
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.tareasPendientes}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500">Por Calificar</p>
                    <Award className="w-4 h-4 text-yellow-500" />
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.entregasPorCalificar}</p>
                </div>
              </div>

              {/* Acciones rápidas */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button
                  onClick={() => setShowNuevaTarea(true)}
                  className="bg-purple-600 text-white p-4 rounded-xl hover:bg-purple-700 transition-colors flex flex-col items-center"
                >
                  <Plus className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Nueva Tarea</span>
                </button>
                <button
                  onClick={() => setShowTomarAsistencia(true)}
                  className="bg-blue-600 text-white p-4 rounded-xl hover:bg-blue-700 transition-colors flex flex-col items-center"
                >
                  <Calendar className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Tomar Asistencia</span>
                </button>
                <button
                  onClick={() => setShowNuevoMaterial(true)}
                  className="bg-green-600 text-white p-4 rounded-xl hover:bg-green-700 transition-colors flex flex-col items-center"
                >
                  <Upload className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Subir Material</span>
                </button>
                <button
                  onClick={() => setShowNuevoAnuncio(true)}
                  className="bg-orange-600 text-white p-4 rounded-xl hover:bg-orange-700 transition-colors flex flex-col items-center"
                >
                  <Bell className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Nuevo Anuncio</span>
                </button>
              </div>

              {/* Próximas tareas y entregas recientes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Próximas tareas */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                  <h2 className="font-semibold text-gray-900 mb-4">Próximas Tareas</h2>
                  <div className="space-y-3">
                    {tareas.filter(t => t.estado === 'activa').slice(0, 3).map(tarea => (
                      <div key={tarea.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{tarea.titulo}</p>
                          <p className="text-xs text-gray-500">{tarea.cursoNombre}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">{tarea.fechaEntrega}</p>
                          <p className="text-xs text-gray-500">{tarea.entregas}/{tarea.totalEstudiantes} entregas</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Entregas recientes */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                  <h2 className="font-semibold text-gray-900 mb-4">Entregas Recientes</h2>
                  <div className="space-y-3">
                    {entregas.filter(e => e.estado === 'entregado').slice(0, 3).map(entrega => (
                      <div key={entrega.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{entrega.estudianteNombre}</p>
                          <p className="text-xs text-gray-500">Tarea: {tareas.find(t => t.id === entrega.tareaId)?.titulo}</p>
                        </div>
                        <button className="text-sm text-purple-600 hover:text-purple-700">
                          Calificar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Anuncios recientes */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <h2 className="font-semibold text-gray-900 mb-4">Anuncios Recientes</h2>
                <div className="space-y-3">
                  {anuncios.slice(0, 2).map(anuncio => (
                    <div key={anuncio.id} className={`p-3 rounded-lg ${anuncio.importante ? 'bg-red-50 border border-red-200' : 'bg-gray-50'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-gray-900">{anuncio.titulo}</p>
                        {anuncio.importante && <span className="text-xs bg-red-200 text-red-700 px-2 py-1 rounded-full">Importante</span>}
                      </div>
                      <p className="text-sm text-gray-600">{anuncio.mensaje}</p>
                      <p className="text-xs text-gray-400 mt-2">{anuncio.fecha}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Mis Cursos */}
          {currentModule === 'cursos' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Mis Cursos</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cursosAsignados.map(curso => (
                  <div key={curso.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                    <div className="h-2 bg-gradient-to-r from-purple-500 to-purple-600"></div>
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-semibold text-lg text-gray-900">{curso.nombre}</h3>
                        <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                          {curso.estado}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">Código: {curso.codigo}</p>
                      <p className="text-sm text-gray-600 mb-2">Nivel: {curso.nivel}</p>
                      <p className="text-sm text-gray-600 mb-2">Horario: {curso.horario}</p>
                      <p className="text-sm text-gray-600 mb-2">Aula: {curso.aula}</p>
                      <p className="text-sm text-gray-600 mb-3">Estudiantes: {curso.estudiantes}</p>
                      
                      {/* Barra de progreso */}
                      <div className="mb-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600">Progreso</span>
                          <span className="font-medium">{curso.progreso}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-purple-600 rounded-full" 
                            style={{ width: `${curso.progreso}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2 mt-3">
                        <button className="flex-1 px-3 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700">
                          Ver detalles
                        </button>
                        <button className="px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50">
                          Estudiantes
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Estudiantes */}
          {currentModule === 'estudiantes' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Estudiantes</h1>
                <select 
                  value={selectedCurso}
                  onChange={(e) => setSelectedCurso(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="todos">Todos los cursos</option>
                  {cursosAsignados.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>

              {/* Lista de estudiantes */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Estudiante</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">DNI</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Asistencia</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Promedio</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Estado</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {estudiantes.map(est => (
                        <tr key={est.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-bold text-purple-700">
                                  {est.nombre.charAt(0)}{est.apellido.charAt(0)}
                                </span>
                              </div>
                              <span className="font-medium text-gray-900">{est.nombre} {est.apellido}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700">{est.dni}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{est.email}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{Math.round(est.asistencias / est.totalClases * 100)}%</td>
                          <td className="px-4 py-3 text-sm font-semibold text-purple-600">{est.promedio}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              est.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {est.estado}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <button 
                              onClick={() => {
                                setSelectedEstudiante(est);
                                setShowDetalleEstudiante(true);
                              }}
                              className="text-sm text-purple-600 hover:text-purple-700"
                            >
                              Ver detalles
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

          {/* Tareas */}
          {currentModule === 'tareas' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Tareas y Evaluaciones</h1>
                <button
                  onClick={() => setShowNuevaTarea(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nueva Tarea</span>
                </button>
              </div>

              {/* Filtros */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-wrap gap-3">
                <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>Todos los cursos</option>
                  {cursosAsignados.map(c => (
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
                  <option>Activas</option>
                  <option>Finalizadas</option>
                </select>
              </div>

              {/* Lista de tareas */}
              <div className="space-y-4">
                {tareas.map(tarea => (
                  <div key={tarea.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getTipoTareaColor(tarea.tipo)}`}>
                            <FileCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{tarea.titulo}</h3>
                            <p className="text-sm text-gray-600">{tarea.cursoNombre}</p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2 ml-13">{tarea.descripcion}</p>
                        
                        <div className="flex flex-wrap gap-4 mt-3 ml-13">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">Entrega: {tarea.fechaEntrega}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Users className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{tarea.entregas}/{tarea.totalEstudiantes} entregas</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 mt-3 md:mt-0">
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${getTipoTareaColor(tarea.tipo)}`}>
                          {tarea.tipo}
                        </span>
                        <button className="px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700">
                          Ver entregas
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Asistencia */}
          {currentModule === 'asistencia' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Control de Asistencia</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cursosAsignados.map(curso => (
                  <div key={curso.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">{curso.nombre}</h3>
                        <p className="text-sm text-gray-600">{curso.horario}</p>
                      </div>
                      <button 
                        onClick={() => {
                          setSelectedCursoAsistencia(curso);
                          setShowTomarAsistencia(true);
                        }}
                        className="px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700"
                      >
                        Tomar Asistencia
                      </button>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Asistencia promedio:</span>
                        <span className="font-medium text-gray-900">85%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full" style={{ width: '85%' }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Materiales */}
          {currentModule === 'materiales' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Materiales de Estudio</h1>
                <button
                  onClick={() => setShowNuevoMaterial(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  <Upload className="w-4 h-4" />
                  <span>Subir Material</span>
                </button>
              </div>

              {/* Filtros */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-wrap gap-3">
                <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                  <option>Todos los cursos</option>
                  {cursosAsignados.map(c => (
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
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Icon className="w-5 h-5 text-purple-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{material.titulo}</h3>
                          <p className="text-sm text-gray-600">{material.cursoNombre}</p>
                          <p className="text-xs text-gray-500 mt-1">{material.descripcion}</p>
                          <div className="flex items-center space-x-3 mt-2 text-xs text-gray-500">
                            <span>{material.fechaSubida}</span>
                            <span>•</span>
                            <span>{material.tamaño}</span>
                            <span>•</span>
                            <span>{material.descargas} descargas</span>
                          </div>
                        </div>
                        <button className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg">
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Calificaciones */}
          {currentModule === 'calificaciones' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Calificaciones</h1>
              
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex gap-4 mb-4">
                  <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                    <option>Seleccionar curso</option>
                    {cursosAsignados.map(c => (
                      <option key={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                  <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                    <option>Seleccionar evaluación</option>
                    {tareas.map(t => (
                      <option key={t.id}>{t.titulo}</option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Estudiante</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Nota</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Estado</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {estudiantes.map(est => (
                        <tr key={est.id}>
                          <td className="px-4 py-3 text-sm text-gray-900">{est.nombre} {est.apellido}</td>
                          <td className="px-4 py-3">
                            <input 
                              type="number" 
                              min="0" 
                              max="10" 
                              step="0.1"
                              className="w-20 px-2 py-1 border border-gray-300 rounded-lg text-sm"
                              placeholder="0.0"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-yellow-600">Pendiente</span>
                          </td>
                          <td className="px-4 py-3">
                            <button className="text-sm text-purple-600 hover:text-purple-700">
                              Guardar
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

          {/* Anuncios */}
          {currentModule === 'anuncios' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Anuncios</h1>
                <button
                  onClick={() => setShowNuevoAnuncio(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nuevo Anuncio</span>
                </button>
              </div>

              <div className="space-y-4">
                {anuncios.map(anuncio => (
                  <div key={anuncio.id} className={`bg-white rounded-xl border ${anuncio.importante ? 'border-red-200' : 'border-gray-200'} shadow-sm p-4`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-gray-900">{anuncio.titulo}</h3>
                          {anuncio.importante && (
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">Importante</span>
                          )}
                        </div>
                        <p className="text-gray-700 mb-2">{anuncio.mensaje}</p>
                        {anuncio.cursoId && (
                          <p className="text-sm text-purple-600 mb-2">
                            Curso: {cursosAsignados.find(c => c.id === anuncio.cursoId)?.nombre}
                          </p>
                        )}
                        <p className="text-xs text-gray-400">{anuncio.fecha}</p>
                      </div>
                      <div className="flex space-x-2">
                        <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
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
                        <p className="text-gray-900 font-medium">{teacherInfo.nombre}</p>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500">Apellido</label>
                        <p className="text-gray-900 font-medium">{teacherInfo.apellido}</p>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-xs text-gray-500">Email</label>
                      <p className="text-gray-900 font-medium">{teacherInfo.email}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-gray-500">Teléfono</label>
                        <p className="text-gray-900 font-medium">{teacherInfo.telefono}</p>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500">Especialidad</label>
                        <p className="text-gray-900 font-medium">{teacherInfo.especialidad}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-gray-500">Departamento</label>
                        <p className="text-gray-900 font-medium">{teacherInfo.departamento}</p>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500">Fecha de Ingreso</label>
                        <p className="text-gray-900 font-medium">{teacherInfo.fechaIngreso}</p>
                      </div>
                    </div>
                  </div>
                  
                  <button className="mt-6 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                    Editar Información
                  </button>
                </div>

                {/* Estadísticas */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Estadísticas</h2>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Cursos</span>
                      <span className="font-bold">{stats.cursosActivos}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Estudiantes</span>
                      <span className="font-bold">{stats.totalEstudiantes}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Tareas activas</span>
                      <span className="font-bold">{stats.tareasPendientes}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Por calificar</span>
                      <span className="font-bold text-yellow-600">{stats.entregasPorCalificar}</span>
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
        </main>
      </div>

      {/* Modal Nueva Tarea */}
      {showNuevaTarea && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Crear Nueva Tarea</h3>
                <button onClick={() => setShowNuevaTarea(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Curso *</label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    <option>Seleccionar curso</option>
                    {cursosAsignados.map(c => (
                      <option key={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
                  <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descripción *</label>
                  <textarea rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg"></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de entrega *</label>
                    <input type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hora de entrega</label>
                    <input type="time" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    <option>Tarea</option>
                    <option>Examen</option>
                    <option>Proyecto</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Archivos adjuntos</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Arrastra archivos o haz clic para seleccionar</p>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button type="button" onClick={() => setShowNuevaTarea(false)} className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                    Cancelar
                  </button>
                  <button type="submit" className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                    Crear Tarea
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tomar Asistencia */}
      {showTomarAsistencia && selectedCursoAsistencia && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Tomar Asistencia</h3>
                  <p className="text-sm text-gray-600">{selectedCursoAsistencia.nombre} - {selectedCursoAsistencia.horario}</p>
                </div>
                <button onClick={() => setShowTomarAsistencia(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mb-4">
                <input type="date" className="px-4 py-2 border border-gray-300 rounded-lg" defaultValue={new Date().toISOString().split('T')[0]} />
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {estudiantes.map(est => (
                  <div key={est.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-purple-700">
                          {est.nombre.charAt(0)}{est.apellido.charAt(0)}
                        </span>
                      </div>
                      <span className="font-medium text-gray-900">{est.nombre} {est.apellido}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="flex items-center space-x-1">
                        <input type="checkbox" className="rounded text-green-600" defaultChecked />
                        <span className="text-sm">Presente</span>
                      </label>
                      <button className="p-1 text-gray-600 hover:bg-gray-200 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex space-x-3 mt-6">
                <button onClick={() => setShowTomarAsistencia(false)} className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                  Cancelar
                </button>
                <button className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                  Guardar Asistencia
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nuevo Material */}
      {showNuevoMaterial && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Subir Material</h3>
                <button onClick={() => setShowNuevoMaterial(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Curso *</label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    <option>Seleccionar curso</option>
                    {cursosAsignados.map(c => (
                      <option key={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
                  <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                  <textarea rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-lg"></textarea>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    <option>PDF</option>
                    <option>Video</option>
                    <option>Presentación</option>
                    <option>Documento</option>
                    <option>Enlace</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Archivo</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Arrastra archivos o haz clic para seleccionar</p>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button type="button" onClick={() => setShowNuevoMaterial(false)} className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                    Cancelar
                  </button>
                  <button type="submit" className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                    Subir Material
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nuevo Anuncio */}
      {showNuevoAnuncio && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Crear Anuncio</h3>
                <button onClick={() => setShowNuevoAnuncio(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Curso (opcional)</label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    <option>Todos los cursos</option>
                    {cursosAsignados.map(c => (
                      <option key={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
                  <input type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mensaje *</label>
                  <textarea rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg"></textarea>
                </div>

                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="importante" className="rounded" />
                  <label htmlFor="importante" className="text-sm text-gray-700">Marcar como importante</label>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button type="button" onClick={() => setShowNuevoAnuncio(false)} className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                    Cancelar
                  </button>
                  <button type="submit" className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                    Publicar Anuncio
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detalle Estudiante */}
      {showDetalleEstudiante && selectedEstudiante && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-lg font-bold text-purple-700">
                      {selectedEstudiante.nombre.charAt(0)}{selectedEstudiante.apellido.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedEstudiante.nombre} {selectedEstudiante.apellido}</h3>
                    <p className="text-sm text-gray-600">{selectedEstudiante.email}</p>
                  </div>
                </div>
                <button onClick={() => setShowDetalleEstudiante(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                {/* Información básica */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500">DNI</p>
                    <p className="font-medium">{selectedEstudiante.dni}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="font-medium">{selectedEstudiante.email}</p>
                  </div>
                </div>

                {/* Estadísticas */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-green-50 p-3 rounded-lg text-center">
                    <p className="text-xs text-gray-600">Asistencia</p>
                    <p className="text-lg font-bold text-green-600">
                      {Math.round(selectedEstudiante.asistencias / selectedEstudiante.totalClases * 100)}%
                    </p>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg text-center">
                    <p className="text-xs text-gray-600">Promedio</p>
                    <p className="text-lg font-bold text-blue-600">{selectedEstudiante.promedio}</p>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-lg text-center">
                    <p className="text-xs text-gray-600">Estado</p>
                    <p className="text-lg font-bold text-purple-600 capitalize">{selectedEstudiante.estado}</p>
                  </div>
                </div>

                {/* Calificaciones */}
                <div>
                  <h4 className="font-medium mb-2">Calificaciones</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs">Curso</th>
                          <th className="px-4 py-2 text-left text-xs">Tipo</th>
                          <th className="px-4 py-2 text-left text-xs">Fecha</th>
                          <th className="px-4 py-2 text-left text-xs">Nota</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {selectedEstudiante.calificaciones.map((cal, index) => (
                          <tr key={index}>
                            <td className="px-4 py-2 text-sm">Matemáticas Avanzadas</td>
                            <td className="px-4 py-2 text-sm capitalize">{cal.tipo}</td>
                            <td className="px-4 py-2 text-sm">{cal.fecha}</td>
                            <td className="px-4 py-2 text-sm font-medium">{cal.nota}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex space-x-3 pt-4">
                  <button className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                    Ver historial completo
                  </button>
                  <button className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                    Enviar mensaje
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}