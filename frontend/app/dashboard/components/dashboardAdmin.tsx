'use client';

import React, { useState, useEffect } from 'react';
import { Token } from "@/app/lib/interfaces/token";
import {
  Users, BookOpen, GraduationCap, DollarSign,
  Settings, LogOut, Menu, X, LayoutDashboard,
  Wallet, FileBarChart, Search, Bell, ChevronRight,
  Plus, ArrowUpCircle, ArrowDownCircle, Filter, Download,
  Edit, Trash2, UserPlus, Calendar, Phone, Mail, Award,
  Clock, MoreVertical, CheckCircle, AlertCircle, XCircle,
  Shield, Key, Globe, Moon, Sun, BellRing, TrendingUp,
  BarChart3, PieChart, Printer, RefreshCw, Upload,
  Eye, EyeOff, Save, Copy, Share2, Star, Home,
  Briefcase, UsersRound, Receipt, FileText
} from 'lucide-react';
import Cookies from "js-cookie";

interface DashboardProps {
  tokenDecoded: Token | null;
}

// Tipos de datos
interface Curso {
  id: string;
  nombre: string;
  codigo: string;
  nivel: string;
  profesor: string;
  profesorId?: string;
  horario: string;
  aula: string;
  cupo: number;
  inscritos: number;
  estado: 'activo' | 'inactivo';
  fechaInicio?: string;
  fechaFin?: string;
  precio: number;
}

interface Profesor {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  especialidad: string;
  titulo: string;
  cursos: number;
  fechaIngreso: string;
  estado: 'activo' | 'inactivo';
}

interface Alumno {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  dni: string;
  telefono: string;
  direccion?: string;
  fechaNacimiento?: string;
  curso: string;
  cursoId?: string;
  fechaRegistro: string;
  estado: 'activo' | 'inactivo' | 'pendiente';
}

interface Transaccion {
  id: string;
  fecha: string;
  hora?: string;
  concepto: string;
  monto: number;
  tipo: 'ingreso' | 'gasto';
  categoria: string;
  alumno?: string;
  alumnoId?: string;
  comprobante?: string;
  metodoPago?: 'efectivo' | 'tarjeta' | 'transferencia' | 'cheque';
  estado: 'completado' | 'pendiente' | 'anulado';
}

// Tipos para permisos
type PermisoAccion = 'ver' | 'crear' | 'editar' | 'eliminar' | 'exportar';
type PermisoModulo = 'cursos' | 'profesores' | 'alumnos' | 'finanzas' | 'reportes' | 'configuracion' | 'usuarios';

interface Permiso {
  modulo: PermisoModulo;
  acciones: PermisoAccion[];
}

type UserRole = 'admin' | 'superadmin' | 'editor' | 'consultor' | 'finanzas' | 'academico';

interface SystemUser {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  username: string;
  rol: UserRole;
  permisos: Permiso[];
  estado: 'activo' | 'inactivo' | 'bloqueado';
  ultimoAcceso?: string;
  fechaCreacion: string;
  avatar?: string;
}

// Lista de permisos disponibles
const PERMISOS_DISPONIBLES: { modulo: PermisoModulo; nombre: string; acciones: { valor: PermisoAccion; nombre: string }[] }[] = [
  {
    modulo: 'cursos',
    nombre: 'Cursos',
    acciones: [
      { valor: 'ver', nombre: 'Ver cursos' },
      { valor: 'crear', nombre: 'Crear cursos' },
      { valor: 'editar', nombre: 'Editar cursos' },
      { valor: 'eliminar', nombre: 'Eliminar cursos' },
      { valor: 'exportar', nombre: 'Exportar cursos' },
    ]
  },
  {
    modulo: 'profesores',
    nombre: 'Profesores',
    acciones: [
      { valor: 'ver', nombre: 'Ver profesores' },
      { valor: 'crear', nombre: 'Crear profesores' },
      { valor: 'editar', nombre: 'Editar profesores' },
      { valor: 'eliminar', nombre: 'Eliminar profesores' },
      { valor: 'exportar', nombre: 'Exportar profesores' },
    ]
  },
  {
    modulo: 'alumnos',
    nombre: 'Alumnos',
    acciones: [
      { valor: 'ver', nombre: 'Ver alumnos' },
      { valor: 'crear', nombre: 'Crear alumnos' },
      { valor: 'editar', nombre: 'Editar alumnos' },
      { valor: 'eliminar', nombre: 'Eliminar alumnos' },
      { valor: 'exportar', nombre: 'Exportar alumnos' },
    ]
  },
  {
    modulo: 'finanzas',
    nombre: 'Finanzas',
    acciones: [
      { valor: 'ver', nombre: 'Ver finanzas' },
      { valor: 'crear', nombre: 'Crear transacciones' },
      { valor: 'editar', nombre: 'Editar transacciones' },
      { valor: 'eliminar', nombre: 'Eliminar transacciones' },
      { valor: 'exportar', nombre: 'Exportar finanzas' },
    ]
  },
  {
    modulo: 'reportes',
    nombre: 'Reportes',
    acciones: [
      { valor: 'ver', nombre: 'Ver reportes' },
      { valor: 'crear', nombre: 'Generar reportes' },
      { valor: 'exportar', nombre: 'Exportar reportes' },
    ]
  },
  {
    modulo: 'configuracion',
    nombre: 'Configuración',
    acciones: [
      { valor: 'ver', nombre: 'Ver configuración' },
      { valor: 'editar', nombre: 'Editar configuración' },
    ]
  },
  {
    modulo: 'usuarios',
    nombre: 'Usuarios',
    acciones: [
      { valor: 'ver', nombre: 'Ver usuarios' },
      { valor: 'crear', nombre: 'Crear usuarios' },
      { valor: 'editar', nombre: 'Editar usuarios' },
      { valor: 'eliminar', nombre: 'Eliminar usuarios' },
    ]
  }
];

// Función para verificar permisos
const tienePermiso = (usuario: SystemUser | null | undefined, modulo: PermisoModulo, accion: PermisoAccion): boolean => {
  if (!usuario) return false;
  if (usuario.rol === 'superadmin') return true;
  const permisoModulo = usuario.permisos.find(p => p.modulo === modulo);
  return permisoModulo ? permisoModulo.acciones.includes(accion) : false;
};

export default function DashboardAdmin({ tokenDecoded }: DashboardProps) {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [currentModule, setCurrentModule] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [fechaActual, setFechaActual] = useState<string>(new Date().toLocaleDateString('es-ES', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }));

  // Estados para filtros
  const [filtroNivel, setFiltroNivel] = useState<string>('todos');
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroTipoTransaccion, setFiltroTipoTransaccion] = useState<string>('todos');
  const [filtroPeriodo, setFiltroPeriodo] = useState<string>('este-mes');
  const [filtroCurso, setFiltroCurso] = useState<string>('todos');
  const [filtroFechaDesde, setFiltroFechaDesde] = useState<string>('');
  const [filtroFechaHasta, setFiltroFechaHasta] = useState<string>('');

  // Estados para modales
  const [showNuevoCurso, setShowNuevoCurso] = useState<boolean>(false);
  const [showNuevoProfesor, setShowNuevoProfesor] = useState<boolean>(false);
  const [showNuevoAlumno, setShowNuevoAlumno] = useState<boolean>(false);
  const [showNuevaTransaccion, setShowNuevaTransaccion] = useState<boolean>(false);
  const [showEditarCurso, setShowEditarCurso] = useState<boolean>(false);
  const [showEditarProfesor, setShowEditarProfesor] = useState<boolean>(false);
  const [showEditarAlumno, setShowEditarAlumno] = useState<boolean>(false);
  const [showEditarTransaccion, setShowEditarTransaccion] = useState<boolean>(false);
  const [showDetalleAlumno, setShowDetalleAlumno] = useState<boolean>(false);
  const [showDetalleProfesor, setShowDetalleProfesor] = useState<boolean>(false);
  const [showDetalleCurso, setShowDetalleCurso] = useState<boolean>(false);
  const [showComprobante, setShowComprobante] = useState<boolean>(false);
  const [showExportar, setShowExportar] = useState<boolean>(false);
  const [showEstadisticas, setShowEstadisticas] = useState<boolean>(false);

  const [selectedCurso, setSelectedCurso] = useState<Curso | null>(null);
  const [selectedProfesor, setSelectedProfesor] = useState<Profesor | null>(null);
  const [selectedAlumno, setSelectedAlumno] = useState<Alumno | null>(null);
  const [selectedTransaccion, setSelectedTransaccion] = useState<Transaccion | null>(null);

  // Estados para configuración
  const [configTab, setConfigTab] = useState<string>('perfil');

  // Estados para usuarios
  const currentUser: SystemUser = {
    id: '1',
    nombre: tokenDecoded?.userName?.split(' ')[0] || 'Admin',
    apellido: tokenDecoded?.userName?.split(' ')[1] || '',
    email: tokenDecoded?.user || 'admin@academia.edu',
    username: tokenDecoded?.user || 'admin',
    rol: (tokenDecoded?.role as UserRole) || 'superadmin',
    permisos: PERMISOS_DISPONIBLES.map(p => ({ modulo: p.modulo, acciones: p.acciones.map(a => a.valor) })),
    estado: 'activo',
    ultimoAcceso: new Date().toISOString(),
    fechaCreacion: '2024-01-01'
  };

  const [systemUsers, setSystemUsers] = useState<SystemUser[]>([
    currentUser,
    {
      id: '2',
      nombre: 'María',
      apellido: 'González',
      email: 'maria.gonzalez@academia.edu',
      username: 'maria.gonzalez',
      rol: 'admin',
      permisos: [
        { modulo: 'cursos', acciones: ['ver', 'crear', 'editar', 'exportar'] },
        { modulo: 'profesores', acciones: ['ver', 'crear', 'editar'] },
        { modulo: 'alumnos', acciones: ['ver', 'crear', 'editar'] },
        { modulo: 'finanzas', acciones: ['ver'] },
        { modulo: 'reportes', acciones: ['ver', 'exportar'] },
      ],
      estado: 'activo',
      ultimoAcceso: '2024-02-19T15:45:00',
      fechaCreacion: '2024-01-15'
    },
    {
      id: '3',
      nombre: 'Carlos',
      apellido: 'López',
      email: 'carlos.lopez@academia.edu',
      username: 'carlos.lopez',
      rol: 'academico',
      permisos: [
        { modulo: 'cursos', acciones: ['ver', 'editar'] },
        { modulo: 'profesores', acciones: ['ver', 'editar'] },
        { modulo: 'alumnos', acciones: ['ver', 'editar'] },
        { modulo: 'reportes', acciones: ['ver'] },
      ],
      estado: 'activo',
      ultimoAcceso: '2024-02-18T09:20:00',
      fechaCreacion: '2024-01-20'
    },
    {
      id: '4',
      nombre: 'Ana',
      apellido: 'Martínez',
      email: 'ana.martinez@academia.edu',
      username: 'ana.martinez',
      rol: 'finanzas',
      permisos: [
        { modulo: 'finanzas', acciones: ['ver', 'crear', 'editar', 'exportar'] },
        { modulo: 'reportes', acciones: ['ver', 'exportar'] },
        { modulo: 'alumnos', acciones: ['ver'] },
      ],
      estado: 'activo',
      ultimoAcceso: '2024-02-17T11:30:00',
      fechaCreacion: '2024-01-25'
    }
  ]);

  const [showNuevoUsuario, setShowNuevoUsuario] = useState<boolean>(false);
  const [showEditarUsuario, setShowEditarUsuario] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [userFilter, setUserFilter] = useState<string>('todos');
  const [userSearch, setUserSearch] = useState<string>('');

  // Datos de ejemplo mejorados
  const [cursos, setCursos] = useState<Curso[]>([
    { 
      id: '1', 
      nombre: 'Matemáticas Avanzadas', 
      codigo: 'MAT-101', 
      nivel: 'Secundaria', 
      profesor: 'Dr. Carlos López',
      profesorId: '1',
      horario: 'Lunes y Miércoles 10:00 - 12:00', 
      aula: 'A-101', 
      cupo: 30, 
      inscritos: 25, 
      estado: 'activo',
      fechaInicio: '2024-03-01',
      fechaFin: '2024-07-15',
      precio: 500
    },
    { 
      id: '2', 
      nombre: 'Literatura Española', 
      codigo: 'LIT-201', 
      nivel: 'Superior', 
      profesor: 'Lic. Ana García',
      profesorId: '2',
      horario: 'Martes y Jueves 14:00 - 16:00', 
      aula: 'B-203', 
      cupo: 25, 
      inscritos: 20, 
      estado: 'activo',
      fechaInicio: '2024-03-01',
      fechaFin: '2024-07-15',
      precio: 450
    },
    { 
      id: '3', 
      nombre: 'Física Básica', 
      codigo: 'FIS-101', 
      nivel: 'Secundaria', 
      profesor: 'Dr. Roberto Martínez',
      profesorId: '3',
      horario: 'Viernes 15:00 - 18:00', 
      aula: 'C-105', 
      cupo: 25, 
      inscritos: 15, 
      estado: 'inactivo',
      fechaInicio: '2024-03-01',
      fechaFin: '2024-07-15',
      precio: 480
    },
  ]);

  const [profesores, setProfesores] = useState<Profesor[]>([
    { 
      id: '1', 
      nombre: 'Carlos', 
      apellido: 'López', 
      email: 'carlos.lopez@instituto.edu', 
      telefono: '123-456-7890', 
      especialidad: 'Matemáticas',
      titulo: 'Doctor en Matemáticas',
      cursos: 3, 
      fechaIngreso: '2020-03-15',
      estado: 'activo' 
    },
    { 
      id: '2', 
      nombre: 'Ana', 
      apellido: 'García', 
      email: 'ana.garcia@instituto.edu', 
      telefono: '123-456-7891', 
      especialidad: 'Literatura',
      titulo: 'Licenciada en Letras',
      cursos: 2, 
      fechaIngreso: '2021-08-20',
      estado: 'activo' 
    },
    { 
      id: '3', 
      nombre: 'Roberto', 
      apellido: 'Martínez', 
      email: 'roberto.martinez@instituto.edu', 
      telefono: '123-456-7892', 
      especialidad: 'Física',
      titulo: 'Doctor en Física',
      cursos: 2, 
      fechaIngreso: '2019-11-10',
      estado: 'inactivo' 
    },
  ]);

  const [alumnos, setAlumnos] = useState<Alumno[]>([
    { 
      id: '1', 
      nombre: 'Juan', 
      apellido: 'Pérez', 
      email: 'juan.perez@email.com', 
      dni: '12345678A', 
      telefono: '123-456-789',
      direccion: 'Av. Principal 123',
      fechaNacimiento: '2005-03-15',
      curso: 'Matemáticas Avanzadas',
      cursoId: '1',
      fechaRegistro: '2024-01-15', 
      estado: 'activo' 
    },
    { 
      id: '2', 
      nombre: 'María', 
      apellido: 'González', 
      email: 'maria.gonzalez@email.com', 
      dni: '87654321B', 
      telefono: '123-456-788',
      direccion: 'Calle 456',
      fechaNacimiento: '2006-07-22',
      curso: 'Literatura Española',
      cursoId: '2',
      fechaRegistro: '2024-01-20', 
      estado: 'activo' 
    },
    { 
      id: '3', 
      nombre: 'Pedro', 
      apellido: 'Ramírez', 
      email: 'pedro.ramirez@email.com', 
      dni: '56789012C', 
      telefono: '123-456-787',
      direccion: 'Av. Central 789',
      fechaNacimiento: '2005-11-30',
      curso: 'Física Básica',
      cursoId: '3',
      fechaRegistro: '2024-01-25', 
      estado: 'inactivo' 
    },
  ]);

  const [transacciones, setTransacciones] = useState<Transaccion[]>([
    { 
      id: '1', 
      fecha: '2024-02-01', 
      hora: '10:30',
      concepto: 'Matrícula Juan Pérez', 
      monto: 500, 
      tipo: 'ingreso', 
      categoria: 'matrícula', 
      alumno: 'Juan Pérez',
      alumnoId: '1',
      comprobante: 'REC-001-2024',
      metodoPago: 'efectivo',
      estado: 'completado' 
    },
    { 
      id: '2', 
      fecha: '2024-02-05', 
      hora: '14:15',
      concepto: 'Salario Profesores', 
      monto: 5000, 
      tipo: 'gasto', 
      categoria: 'salarios',
      comprobante: 'REC-002-2024',
      metodoPago: 'transferencia',
      estado: 'completado' 
    },
    { 
      id: '3', 
      fecha: '2024-02-10', 
      hora: '09:45',
      concepto: 'Material Didáctico', 
      monto: 250, 
      tipo: 'gasto', 
      categoria: 'material',
      comprobante: 'REC-003-2024',
      metodoPago: 'tarjeta',
      estado: 'pendiente' 
    },
    { 
      id: '4', 
      fecha: '2024-02-15', 
      hora: '16:20',
      concepto: 'Mensualidad Ana López', 
      monto: 300, 
      tipo: 'ingreso', 
      categoria: 'mensualidad', 
      alumno: 'Ana López',
      alumnoId: '4',
      comprobante: 'REC-004-2024',
      metodoPago: 'transferencia',
      estado: 'completado' 
    },
  ]);

  // Estadísticas mejoradas
  const stats = {
    alumnos: alumnos.length,
    alumnosActivos: alumnos.filter(a => a.estado === 'activo').length,
    profesores: profesores.length,
    profesoresActivos: profesores.filter(p => p.estado === 'activo').length,
    cursos: cursos.length,
    cursosActivos: cursos.filter(c => c.estado === 'activo').length,
    ingresos: transacciones.filter(t => t.tipo === 'ingreso' && t.estado === 'completado').reduce((sum, t) => sum + t.monto, 0),
    gastos: transacciones.filter(t => t.tipo === 'gasto' && t.estado === 'completado').reduce((sum, t) => sum + t.monto, 0),
    balance: transacciones.filter(t => t.tipo === 'ingreso' && t.estado === 'completado').reduce((sum, t) => sum + t.monto, 0) - 
             transacciones.filter(t => t.tipo === 'gasto' && t.estado === 'completado').reduce((sum, t) => sum + t.monto, 0),
    transaccionesHoy: transacciones.filter(t => t.fecha === new Date().toISOString().split('T')[0]).length,
    alumnosPorCurso: cursos.map(c => ({ 
      curso: c.nombre, 
      cantidad: alumnos.filter(a => a.cursoId === c.id).length 
    }))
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

  if (!tokenDecoded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center p-6 bg-white rounded-lg shadow-sm border border-gray-200 max-w-sm w-full">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <p className="text-red-600 font-medium">Acceso no autorizado</p>
        </div>
      </div>
    );
  }

  const modules = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, color: 'blue' },
    { id: 'cursos', name: 'Cursos', icon: BookOpen, color: 'green' },
    { id: 'profesores', name: 'Profesores', icon: GraduationCap, color: 'purple' },
    { id: 'alumnos', name: 'Alumnos', icon: Users, color: 'orange' },
    { id: 'finanzas', name: 'Finanzas', icon: Wallet, color: 'emerald' },
    { id: 'reportes', name: 'Reportes', icon: FileBarChart, color: 'red' },
    { id: 'configuracion', name: 'Configuración', icon: Settings, color: 'gray' },
  ];

  // Filtrar módulos según permisos
  const modulesDisponibles = modules.filter(module => {
    if (module.id === 'dashboard') return true;
    if (module.id === 'cursos') return tienePermiso(currentUser, 'cursos', 'ver');
    if (module.id === 'profesores') return tienePermiso(currentUser, 'profesores', 'ver');
    if (module.id === 'alumnos') return tienePermiso(currentUser, 'alumnos', 'ver');
    if (module.id === 'finanzas') return tienePermiso(currentUser, 'finanzas', 'ver');
    if (module.id === 'reportes') return tienePermiso(currentUser, 'reportes', 'ver');
    if (module.id === 'configuracion') return tienePermiso(currentUser, 'configuracion', 'ver');
    return false;
  });

  // Handlers
  const handleLogout = () => {
    Cookies.remove('accesToken');
    window.location.reload();
  };

  const handleCrearCurso = (curso: Omit<Curso, 'id' | 'inscritos' | 'estado'>): void => {
    if (!tienePermiso(currentUser, 'cursos', 'crear')) {
      alert('No tienes permiso para crear cursos');
      return;
    }
    const nuevoCurso: Curso = {
      ...curso,
      id: Date.now().toString(),
      inscritos: 0,
      estado: 'activo'
    };
    setCursos([...cursos, nuevoCurso]);
    setShowNuevoCurso(false);
  };

  const handleEditarCurso = (curso: Curso): void => {
    if (!tienePermiso(currentUser, 'cursos', 'editar')) {
      alert('No tienes permiso para editar cursos');
      return;
    }
    setCursos(cursos.map(c => c.id === curso.id ? curso : c));
    setShowEditarCurso(false);
    setSelectedCurso(null);
  };

  const handleCrearProfesor = (profesor: Omit<Profesor, 'id' | 'cursos' | 'estado'>): void => {
    if (!tienePermiso(currentUser, 'profesores', 'crear')) {
      alert('No tienes permiso para crear profesores');
      return;
    }
    const nuevoProfesor: Profesor = {
      ...profesor,
      id: Date.now().toString(),
      cursos: 0,
      estado: 'activo'
    };
    setProfesores([...profesores, nuevoProfesor]);
    setShowNuevoProfesor(false);
  };

  const handleEditarProfesor = (profesor: Profesor): void => {
    if (!tienePermiso(currentUser, 'profesores', 'editar')) {
      alert('No tienes permiso para editar profesores');
      return;
    }
    setProfesores(profesores.map(p => p.id === profesor.id ? profesor : p));
    setShowEditarProfesor(false);
    setSelectedProfesor(null);
  };

  const handleCrearAlumno = (alumno: Omit<Alumno, 'id' | 'fechaRegistro' | 'estado'>): void => {
    if (!tienePermiso(currentUser, 'alumnos', 'crear')) {
      alert('No tienes permiso para crear alumnos');
      return;
    }
    const nuevoAlumno: Alumno = {
      ...alumno,
      id: Date.now().toString(),
      fechaRegistro: new Date().toISOString().split('T')[0],
      estado: 'activo'
    };
    setAlumnos([...alumnos, nuevoAlumno]);
    setShowNuevoAlumno(false);
  };

  const handleEditarAlumno = (alumno: Alumno): void => {
    if (!tienePermiso(currentUser, 'alumnos', 'editar')) {
      alert('No tienes permiso para editar alumnos');
      return;
    }
    setAlumnos(alumnos.map(a => a.id === alumno.id ? alumno : a));
    setShowEditarAlumno(false);
    setSelectedAlumno(null);
  };

  const handleCrearTransaccion = (transaccion: Omit<Transaccion, 'id' | 'fecha'> & { hora?: string }): void => {
    if (!tienePermiso(currentUser, 'finanzas', 'crear')) {
      alert('No tienes permiso para crear transacciones');
      return;
    }
    const nuevaTransaccion: Transaccion = {
      ...transaccion,
      id: Date.now().toString(),
      fecha: new Date().toISOString().split('T')[0],
      hora: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    };
    setTransacciones([nuevaTransaccion, ...transacciones]);
    setShowNuevaTransaccion(false);
  };

  const handleEditarTransaccion = (transaccion: Transaccion): void => {
    if (!tienePermiso(currentUser, 'finanzas', 'editar')) {
      alert('No tienes permiso para editar transacciones');
      return;
    }
    setTransacciones(transacciones.map(t => t.id === transaccion.id ? transaccion : t));
    setShowEditarTransaccion(false);
    setSelectedTransaccion(null);
  };

  const handleCrearUsuario = (usuario: Omit<SystemUser, 'id' | 'permisos' | 'fechaCreacion' | 'estado'> & { permisos: Permiso[] }): void => {
    if (!tienePermiso(currentUser, 'usuarios', 'crear')) {
      alert('No tienes permiso para crear usuarios');
      return;
    }
    const nuevoUsuario: SystemUser = {
      ...usuario,
      id: Date.now().toString(),
      fechaCreacion: new Date().toISOString(),
      estado: 'activo'
    };
    setSystemUsers([nuevoUsuario, ...systemUsers]);
    setShowNuevoUsuario(false);
  };

  const handleEditarUsuario = (usuario: SystemUser): void => {
    if (!tienePermiso(currentUser, 'usuarios', 'editar')) {
      alert('No tienes permiso para editar usuarios');
      return;
    }
    setSystemUsers(systemUsers.map(u => u.id === usuario.id ? usuario : u));
    setShowEditarUsuario(false);
    setSelectedUser(null);
  };

  const handleCambiarEstadoUsuario = (id: string, nuevoEstado: 'activo' | 'inactivo' | 'bloqueado'): void => {
    if (!tienePermiso(currentUser, 'usuarios', 'editar')) {
      alert('No tienes permiso para cambiar el estado de usuarios');
      return;
    }
    setSystemUsers(systemUsers.map(u => u.id === id ? { ...u, estado: nuevoEstado } : u));
  };

  const handleEliminarCurso = (id: string): void => {
    if (!tienePermiso(currentUser, 'cursos', 'eliminar')) {
      alert('No tienes permiso para eliminar cursos');
      return;
    }
    if (confirm('¿Estás seguro de eliminar este curso?')) {
      setCursos(cursos.filter(c => c.id !== id));
    }
  };

  const handleEliminarProfesor = (id: string): void => {
    if (!tienePermiso(currentUser, 'profesores', 'eliminar')) {
      alert('No tienes permiso para eliminar profesores');
      return;
    }
    if (confirm('¿Estás seguro de eliminar este profesor?')) {
      setProfesores(profesores.filter(p => p.id !== id));
    }
  };

  const handleEliminarAlumno = (id: string): void => {
    if (!tienePermiso(currentUser, 'alumnos', 'eliminar')) {
      alert('No tienes permiso para eliminar alumnos');
      return;
    }
    if (confirm('¿Estás seguro de eliminar este alumno?')) {
      setAlumnos(alumnos.filter(a => a.id !== id));
    }
  };

  const handleEliminarTransaccion = (id: string): void => {
    if (!tienePermiso(currentUser, 'finanzas', 'eliminar')) {
      alert('No tienes permiso para eliminar transacciones');
      return;
    }
    if (confirm('¿Estás seguro de eliminar esta transacción?')) {
      setTransacciones(transacciones.filter(t => t.id !== id));
    }
  };

  const handleAnularTransaccion = (id: string): void => {
    if (!tienePermiso(currentUser, 'finanzas', 'editar')) {
      alert('No tienes permiso para anular transacciones');
      return;
    }
    if (confirm('¿Estás seguro de anular esta transacción?')) {
      setTransacciones(transacciones.map(t => 
        t.id === id ? { ...t, estado: 'anulado' } : t
      ));
    }
  };

  // Filtrar cursos
  const cursosFiltrados: Curso[] = cursos.filter(c => {
    const matchesSearch = c.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.codigo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.profesor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesNivel = filtroNivel === 'todos' || c.nivel === filtroNivel;
    const matchesEstado = filtroEstado === 'todos' || c.estado === filtroEstado;
    return matchesSearch && matchesNivel && matchesEstado;
  });

  // Filtrar profesores
  const profesoresFiltrados: Profesor[] = profesores.filter(p => {
    const matchesSearch = `${p.nombre} ${p.apellido}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.especialidad.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesEstado = filtroEstado === 'todos' || p.estado === filtroEstado;
    return matchesSearch && matchesEstado;
  });

  // Filtrar alumnos
  const alumnosFiltrados: Alumno[] = alumnos.filter(a => {
    const matchesSearch = `${a.nombre} ${a.apellido}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         a.dni.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         a.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCurso = filtroCurso === 'todos' || a.curso === filtroCurso;
    const matchesEstado = filtroEstado === 'todos' || a.estado === filtroEstado;
    return matchesSearch && matchesCurso && matchesEstado;
  });

  // Filtrar transacciones
  const transaccionesFiltradas: Transaccion[] = transacciones.filter(t => {
    const matchesSearch = t.concepto.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (t.alumno && t.alumno.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (t.comprobante && t.comprobante.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesTipo = filtroTipoTransaccion === 'todos' || t.tipo === filtroTipoTransaccion;
    
    let matchesPeriodo = true;
    const fechaTransaccion = new Date(t.fecha);
    const hoy = new Date();
    
    if (filtroPeriodo === 'hoy') {
      matchesPeriodo = fechaTransaccion.toDateString() === hoy.toDateString();
    } else if (filtroPeriodo === 'este-mes') {
      matchesPeriodo = fechaTransaccion.getMonth() === hoy.getMonth() && 
                      fechaTransaccion.getFullYear() === hoy.getFullYear();
    } else if (filtroPeriodo === 'mes-anterior') {
      const mesAnterior = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
      matchesPeriodo = fechaTransaccion.getMonth() === mesAnterior.getMonth() &&
                      fechaTransaccion.getFullYear() === mesAnterior.getFullYear();
    }
    
    // Filtro por rango de fechas personalizado
    if (filtroFechaDesde && filtroFechaHasta) {
      const desde = new Date(filtroFechaDesde);
      const hasta = new Date(filtroFechaHasta);
      matchesPeriodo = fechaTransaccion >= desde && fechaTransaccion <= hasta;
    }
    
    return matchesSearch && matchesTipo && matchesPeriodo;
  });

  // Filtrar usuarios
  const usuariosFiltrados: SystemUser[] = systemUsers.filter(u => {
    const matchesSearch = `${u.nombre} ${u.apellido} ${u.email} ${u.username}`.toLowerCase().includes(userSearch.toLowerCase());
    const matchesFilter = userFilter === 'todos' || u.estado === userFilter || u.rol === userFilter;
    return matchesSearch && matchesFilter;
  });

  // Funciones auxiliares
  const getRolColor = (rol: UserRole): string => {
    const colores: Record<UserRole, string> = {
      superadmin: 'bg-purple-100 text-purple-800 border-purple-200',
      admin: 'bg-blue-100 text-blue-800 border-blue-200',
      editor: 'bg-green-100 text-green-800 border-green-200',
      finanzas: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      academico: 'bg-orange-100 text-orange-800 border-orange-200',
      consultor: 'bg-gray-100 text-gray-800 border-gray-200',
    };
    return colores[rol] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getEstadoColor = (estado: string): string => {
    const colores: Record<string, string> = {
      activo: 'bg-green-100 text-green-700',
      inactivo: 'bg-gray-100 text-gray-600',
      bloqueado: 'bg-red-100 text-red-700',
      pendiente: 'bg-yellow-100 text-yellow-700',
      completado: 'bg-green-100 text-green-700',
      anulado: 'bg-red-100 text-red-700',
    };
    return colores[estado] || 'bg-gray-100 text-gray-600';
  };

  const getTipoColor = (tipo: string): string => {
    const colores: Record<string, string> = {
      ingreso: 'text-green-600 bg-green-50',
      gasto: 'text-red-600 bg-red-50',
    };
    return colores[tipo] || 'text-gray-600 bg-gray-50';
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const formatDate = (date: string): string => {
    return new Date(date).toLocaleDateString('es-ES');
  };

  // Renderizado principal
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
      {/* Header móvil */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">Academia</span>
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
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-lg font-bold text-blue-700">
                      {currentUser.nombre?.charAt(0) || 'A'}{currentUser.apellido?.charAt(0) || ''}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{currentUser.nombre} {currentUser.apellido}</p>
                    <p className="text-sm text-gray-500 capitalize">{currentUser.rol}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 active:bg-gray-100 rounded-lg touch-manipulation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {modulesDisponibles.map((module) => {
                  const Icon = module.icon;
                  const isActive = currentModule === module.id;
                  return (
                    <button
                      key={module.id}
                      onClick={() => {
                        setCurrentModule(module.id);
                        setMobileMenuOpen(false);
                        setSearchQuery('');
                      }}
                      className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-base ${
                        isActive 
                          ? `bg-${module.color}-50 text-${module.color}-700 font-medium` 
                          : 'text-gray-700 active:bg-gray-50'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? `text-${module.color}-600` : 'text-gray-500'}`} />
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
            {sidebarOpen && <span className="text-lg font-bold text-gray-900">Academia</span>}
          </div>
        </div>

        <div className="p-4 border-b border-gray-200">
          <div className={`flex items-center ${sidebarOpen ? 'space-x-3' : 'justify-center'}`}>
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center border-2 border-blue-200 flex-shrink-0">
              <span className="text-sm font-bold text-blue-700">
                {currentUser.nombre?.charAt(0) || 'A'}{currentUser.apellido?.charAt(0) || ''}
              </span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{currentUser.nombre} {currentUser.apellido}</p>
                <p className="text-xs text-gray-600 mt-0.5 capitalize">{currentUser.rol}</p>
              </div>
            )}
          </div>
        </div>

        <nav className="py-4">
          {modulesDisponibles.map((module) => {
            const Icon = module.icon;
            const isActive = currentModule === module.id;
            return (
              <button
                key={module.id}
                onClick={() => setCurrentModule(module.id)}
                className={`w-full flex items-center px-4 py-3 text-sm transition-colors ${
                  isActive 
                    ? `bg-${module.color}-50 text-${module.color}-700 border-r-2 border-${module.color}-600 font-semibold` 
                    : 'text-gray-700 hover:bg-gray-50'
                } ${!sidebarOpen && 'justify-center'}`}
              >
                <Icon className={`w-5 h-5 ${sidebarOpen ? 'mr-3' : ''} ${isActive ? `text-${module.color}-600` : 'text-gray-500'}`} />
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
                  placeholder="Buscar cursos, profesores, alumnos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-600 hidden lg:block">{fechaActual}</span>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
                <Bell className="w-5 h-5 text-gray-700" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">{currentUser.nombre} {currentUser.apellido}</span>
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-blue-700">
                    {currentUser.nombre.charAt(0)}{currentUser.apellido.charAt(0)}
                  </span>
                </div>
              </div>
            </div>
          </header>
        )}

        {/* Contenido principal */}
        <main className={`p-4 md:p-6 ${isMobile ? 'pt-16' : ''}`}>
          {/* Dashboard */}
          {currentModule === 'dashboard' && (
            <div className="space-y-6">
              {/* Bienvenida */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white">
                <h1 className="text-2xl md:text-3xl font-bold mb-2">
                  ¡Bienvenido, {currentUser.nombre}!
                </h1>
                <p className="text-blue-100">{fechaActual}</p>
              </div>

              {/* Tarjetas de estadísticas principales */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-600 uppercase">Alumnos</p>
                    <Users className="w-5 h-5 text-blue-500" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{stats.alumnos}</p>
                  <p className="text-xs text-green-600 mt-1">{stats.alumnosActivos} activos</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-600 uppercase">Profesores</p>
                    <GraduationCap className="w-5 h-5 text-purple-500" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{stats.profesores}</p>
                  <p className="text-xs text-green-600 mt-1">{stats.profesoresActivos} activos</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-600 uppercase">Cursos</p>
                    <BookOpen className="w-5 h-5 text-green-500" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{stats.cursos}</p>
                  <p className="text-xs text-green-600 mt-1">{stats.cursosActivos} activos</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-600 uppercase">Balance</p>
                    <Wallet className="w-5 h-5 text-emerald-500" />
                  </div>
                  <p className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatCurrency(stats.balance)}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">Transacciones hoy: {stats.transaccionesHoy}</p>
                </div>
              </div>

              {/* Gráficos y estadísticas */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Alumnos por curso */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Alumnos por Curso</h2>
                  <div className="space-y-3">
                    {stats.alumnosPorCurso.map(item => (
                      <div key={item.curso}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{item.curso}</span>
                          <span className="font-medium text-gray-900">{item.cantidad} alumnos</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-600 rounded-full" 
                            style={{ width: `${(item.cantidad / stats.alumnos) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Resumen financiero */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Resumen Financiero</h2>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Ingresos</span>
                      <span className="text-lg font-bold text-green-600">{formatCurrency(stats.ingresos)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Gastos</span>
                      <span className="text-lg font-bold text-red-600">{formatCurrency(stats.gastos)}</span>
                    </div>
                    <div className="pt-3 border-t border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-gray-900">Balance</span>
                        <span className={`text-xl font-bold ${stats.balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {formatCurrency(stats.balance)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Acciones rápidas */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {tienePermiso(currentUser, 'cursos', 'crear') && (
                  <button
                    onClick={() => setShowNuevoCurso(true)}
                    className="bg-green-600 text-white p-4 rounded-xl hover:bg-green-700 transition-colors flex flex-col items-center"
                  >
                    <Plus className="w-6 h-6 mb-2" />
                    <span className="text-sm font-medium">Nuevo Curso</span>
                  </button>
                )}
                {tienePermiso(currentUser, 'profesores', 'crear') && (
                  <button
                    onClick={() => setShowNuevoProfesor(true)}
                    className="bg-purple-600 text-white p-4 rounded-xl hover:bg-purple-700 transition-colors flex flex-col items-center"
                  >
                    <UserPlus className="w-6 h-6 mb-2" />
                    <span className="text-sm font-medium">Nuevo Profesor</span>
                  </button>
                )}
                {tienePermiso(currentUser, 'alumnos', 'crear') && (
                  <button
                    onClick={() => setShowNuevoAlumno(true)}
                    className="bg-blue-600 text-white p-4 rounded-xl hover:bg-blue-700 transition-colors flex flex-col items-center"
                  >
                    <UserPlus className="w-6 h-6 mb-2" />
                    <span className="text-sm font-medium">Nuevo Alumno</span>
                  </button>
                )}
                {tienePermiso(currentUser, 'finanzas', 'crear') && (
                  <button
                    onClick={() => setShowNuevaTransaccion(true)}
                    className="bg-emerald-600 text-white p-4 rounded-xl hover:bg-emerald-700 transition-colors flex flex-col items-center"
                  >
                    <Wallet className="w-6 h-6 mb-2" />
                    <span className="text-sm font-medium">Nueva Transacción</span>
                  </button>
                )}
              </div>

              {/* Últimas transacciones */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="font-semibold text-gray-900">Últimas Transacciones</h2>
                  <button 
                    onClick={() => setCurrentModule('finanzas')}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    Ver todas
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Fecha</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Concepto</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Alumno</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Monto</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {transacciones.slice(0, 5).map(transaccion => (
                        <tr key={transaccion.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-700">{formatDate(transaccion.fecha)}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{transaccion.concepto}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{transaccion.alumno || '-'}</td>
                          <td className="px-4 py-3">
                            <span className={`text-sm font-semibold ${getTipoColor(transaccion.tipo)} px-2 py-1 rounded`}>
                              {transaccion.tipo === 'ingreso' ? '+' : '-'}{formatCurrency(transaccion.monto)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getEstadoColor(transaccion.estado)}`}>
                              {transaccion.estado}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Módulo de Cursos */}
          {currentModule === 'cursos' && tienePermiso(currentUser, 'cursos', 'ver') && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Cursos</h1>
                <div className="flex space-x-2">
                  {tienePermiso(currentUser, 'cursos', 'exportar') && (
                    <button
                      onClick={() => setShowExportar(true)}
                      className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50"
                    >
                      <Download className="w-4 h-4" />
                      <span>Exportar</span>
                    </button>
                  )}
                  {tienePermiso(currentUser, 'cursos', 'crear') && (
                    <button
                      onClick={() => setShowNuevoCurso(true)}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Nuevo curso</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Filtros */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-wrap gap-3">
                <select
                  value={filtroNivel}
                  onChange={(e) => setFiltroNivel(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="todos">Todos los niveles</option>
                  <option value="Secundaria">Secundaria</option>
                  <option value="Superior">Superior</option>
                </select>
                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="todos">Todos los estados</option>
                  <option value="activo">Activos</option>
                  <option value="inactivo">Inactivos</option>
                </select>
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar cursos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Tabla de cursos */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px]">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Curso</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Código</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Nivel</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Profesor</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Horario</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Inscritos</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Precio</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Estado</th>
                        {(tienePermiso(currentUser, 'cursos', 'editar') || tienePermiso(currentUser, 'cursos', 'eliminar')) && (
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Acciones</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {cursosFiltrados.map(curso => (
                        <tr key={curso.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <button
                              onClick={() => {
                                setSelectedCurso(curso);
                                setShowDetalleCurso(true);
                              }}
                              className="text-sm font-semibold text-gray-900 hover:text-blue-600"
                            >
                              {curso.nombre}
                            </button>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">{curso.codigo}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{curso.nivel}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{curso.profesor}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{curso.horario}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{curso.inscritos}/{curso.cupo}</td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{formatCurrency(curso.precio)}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-3 py-1.5 text-xs font-medium rounded-full ${
                              curso.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                            }`}>
                              {curso.estado}
                            </span>
                          </td>
                          {(tienePermiso(currentUser, 'cursos', 'editar') || tienePermiso(currentUser, 'cursos', 'eliminar')) && (
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                {tienePermiso(currentUser, 'cursos', 'editar') && (
                                  <button
                                    onClick={() => {
                                      setSelectedCurso(curso);
                                      setShowEditarCurso(true);
                                    }}
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Editar"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                )}
                                {tienePermiso(currentUser, 'cursos', 'eliminar') && (
                                  <button
                                    onClick={() => handleEliminarCurso(curso.id)}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {cursosFiltrados.length === 0 && (
                  <div className="text-center py-12">
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">No se encontraron cursos</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Módulo de Profesores */}
          {currentModule === 'profesores' && tienePermiso(currentUser, 'profesores', 'ver') && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Profesores</h1>
                <div className="flex space-x-2">
                  {tienePermiso(currentUser, 'profesores', 'exportar') && (
                    <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50">
                      <Download className="w-4 h-4" />
                      <span>Exportar</span>
                    </button>
                  )}
                  {tienePermiso(currentUser, 'profesores', 'crear') && (
                    <button
                      onClick={() => setShowNuevoProfesor(true)}
                      className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Nuevo profesor</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Filtros */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-wrap gap-3">
                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="todos">Todos los estados</option>
                  <option value="activo">Activos</option>
                  <option value="inactivo">Inactivos</option>
                </select>
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar profesores..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Grid de profesores */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {profesoresFiltrados.map(profesor => (
                  <div key={profesor.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                            <span className="text-lg font-bold text-purple-700">
                              {profesor.nombre.charAt(0)}{profesor.apellido.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{profesor.nombre} {profesor.apellido}</h3>
                            <p className="text-sm text-gray-600">{profesor.titulo}</p>
                          </div>
                        </div>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          profesor.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {profesor.estado}
                        </span>
                      </div>
                      
                      <div className="space-y-2 mt-3">
                        <div className="flex items-center text-sm text-gray-600">
                          <Mail className="w-4 h-4 mr-2 text-gray-400" />
                          {profesor.email}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="w-4 h-4 mr-2 text-gray-400" />
                          {profesor.telefono}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Award className="w-4 h-4 mr-2 text-gray-400" />
                          {profesor.especialidad}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <BookOpen className="w-4 h-4 mr-2 text-gray-400" />
                          {profesor.cursos} cursos
                        </div>
                      </div>

                      <div className="flex space-x-2 mt-4">
                        <button
                          onClick={() => {
                            setSelectedProfesor(profesor);
                            setShowDetalleProfesor(true);
                          }}
                          className="flex-1 px-3 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700"
                        >
                          Ver detalles
                        </button>
                        {tienePermiso(currentUser, 'profesores', 'editar') && (
                          <button
                            onClick={() => {
                              setSelectedProfesor(profesor);
                              setShowEditarProfesor(true);
                            }}
                            className="p-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Módulo de Alumnos */}
          {currentModule === 'alumnos' && tienePermiso(currentUser, 'alumnos', 'ver') && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Alumnos</h1>
                <div className="flex space-x-2">
                  {tienePermiso(currentUser, 'alumnos', 'exportar') && (
                    <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50">
                      <Download className="w-4 h-4" />
                      <span>Exportar</span>
                    </button>
                  )}
                  {tienePermiso(currentUser, 'alumnos', 'crear') && (
                    <button
                      onClick={() => setShowNuevoAlumno(true)}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Nuevo alumno</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Filtros */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-wrap gap-3">
                <select
                  value={filtroCurso}
                  onChange={(e) => setFiltroCurso(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="todos">Todos los cursos</option>
                  {cursos.map(curso => (
                    <option key={curso.id} value={curso.nombre}>{curso.nombre}</option>
                  ))}
                </select>
                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="todos">Todos los estados</option>
                  <option value="activo">Activos</option>
                  <option value="inactivo">Inactivos</option>
                  <option value="pendiente">Pendientes</option>
                </select>
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar alumnos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Tabla de alumnos */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px]">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Alumno</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">DNI</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Teléfono</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Curso</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Fecha Registro</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Estado</th>
                        {(tienePermiso(currentUser, 'alumnos', 'editar') || tienePermiso(currentUser, 'alumnos', 'eliminar')) && (
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Acciones</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {alumnosFiltrados.map(alumno => (
                        <tr key={alumno.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <button
                              onClick={() => {
                                setSelectedAlumno(alumno);
                                setShowDetalleAlumno(true);
                              }}
                              className="text-sm font-semibold text-gray-900 hover:text-blue-600"
                            >
                              {alumno.nombre} {alumno.apellido}
                            </button>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">{alumno.dni}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{alumno.email}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{alumno.telefono}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{alumno.curso}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{formatDate(alumno.fechaRegistro)}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-3 py-1.5 text-xs font-medium rounded-full ${
                              alumno.estado === 'activo' ? 'bg-green-100 text-green-700' :
                              alumno.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {alumno.estado}
                            </span>
                          </td>
                          {(tienePermiso(currentUser, 'alumnos', 'editar') || tienePermiso(currentUser, 'alumnos', 'eliminar')) && (
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                {tienePermiso(currentUser, 'alumnos', 'editar') && (
                                  <button
                                    onClick={() => {
                                      setSelectedAlumno(alumno);
                                      setShowEditarAlumno(true);
                                    }}
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Editar"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                )}
                                {tienePermiso(currentUser, 'alumnos', 'eliminar') && (
                                  <button
                                    onClick={() => handleEliminarAlumno(alumno.id)}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Módulo de Finanzas */}
          {currentModule === 'finanzas' && tienePermiso(currentUser, 'finanzas', 'ver') && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Finanzas</h1>
                <div className="flex space-x-2">
                  {tienePermiso(currentUser, 'finanzas', 'exportar') && (
                    <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50">
                      <Download className="w-4 h-4" />
                      <span>Exportar</span>
                    </button>
                  )}
                  {tienePermiso(currentUser, 'finanzas', 'crear') && (
                    <button
                      onClick={() => setShowNuevaTransaccion(true)}
                      className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Nueva transacción</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Resumen financiero */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-sm text-gray-500 mb-1">Ingresos</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.ingresos)}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-sm text-gray-500 mb-1">Gastos</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.gastos)}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-sm text-gray-500 mb-1">Balance</p>
                  <p className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatCurrency(stats.balance)}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-sm text-gray-500 mb-1">Transacciones</p>
                  <p className="text-2xl font-bold text-gray-900">{transacciones.length}</p>
                </div>
              </div>

              {/* Filtros */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-wrap gap-3">
                <select
                  value={filtroTipoTransaccion}
                  onChange={(e) => setFiltroTipoTransaccion(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="todos">Todos los tipos</option>
                  <option value="ingreso">Ingresos</option>
                  <option value="gasto">Gastos</option>
                </select>
                <select
                  value={filtroPeriodo}
                  onChange={(e) => setFiltroPeriodo(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="hoy">Hoy</option>
                  <option value="este-mes">Este mes</option>
                  <option value="mes-anterior">Mes anterior</option>
                </select>
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar transacciones..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Tabla de transacciones */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px]">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Fecha</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Comprobante</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Concepto</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Categoría</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Alumno</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Monto</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Método</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Estado</th>
                        {(tienePermiso(currentUser, 'finanzas', 'editar') || tienePermiso(currentUser, 'finanzas', 'eliminar')) && (
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Acciones</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {transaccionesFiltradas.map(transaccion => (
                        <tr key={transaccion.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-sm text-gray-700">
                            {formatDate(transaccion.fecha)}<br />
                            <span className="text-xs text-gray-500">{transaccion.hora}</span>
                          </td>
                          <td className="px-6 py-4 text-sm font-mono text-gray-700">{transaccion.comprobante}</td>
                          <td className="px-6 py-4">
                            <p className="text-sm font-semibold text-gray-900">{transaccion.concepto}</p>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">{transaccion.categoria}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{transaccion.alumno || '-'}</td>
                          <td className="px-6 py-4">
                            <span className={`text-sm font-semibold ${getTipoColor(transaccion.tipo)} px-2 py-1 rounded`}>
                              {transaccion.tipo === 'ingreso' ? '+' : '-'}{formatCurrency(transaccion.monto)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 capitalize">{transaccion.metodoPago || '-'}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-3 py-1.5 text-xs font-medium rounded-full ${getEstadoColor(transaccion.estado)}`}>
                              {transaccion.estado}
                            </span>
                          </td>
                          {(tienePermiso(currentUser, 'finanzas', 'editar') || tienePermiso(currentUser, 'finanzas', 'eliminar')) && (
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => {
                                    setSelectedTransaccion(transaccion);
                                    setShowComprobante(true);
                                  }}
                                  className="p-1.5 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                                  title="Ver comprobante"
                                >
                                  <FileText className="w-4 h-4" />
                                </button>
                                {tienePermiso(currentUser, 'finanzas', 'editar') && transaccion.estado !== 'anulado' && (
                                  <button
                                    onClick={() => {
                                      setSelectedTransaccion(transaccion);
                                      setShowEditarTransaccion(true);
                                    }}
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Editar"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                )}
                                {tienePermiso(currentUser, 'finanzas', 'editar') && transaccion.estado === 'completado' && (
                                  <button
                                    onClick={() => handleAnularTransaccion(transaccion.id)}
                                    className="p-1.5 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                                    title="Anular"
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </button>
                                )}
                                {tienePermiso(currentUser, 'finanzas', 'eliminar') && (
                                  <button
                                    onClick={() => handleEliminarTransaccion(transaccion.id)}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Configuración */}
          {currentModule === 'configuracion' && tienePermiso(currentUser, 'configuracion', 'ver') && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Configuración</h1>

              {/* Tabs */}
              <div className="border-b border-gray-200 overflow-x-auto">
                <div className="flex space-x-6 min-w-max">
                  <button
                    onClick={() => setConfigTab('perfil')}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                      configTab === 'perfil'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Mi Perfil
                  </button>
                  {tienePermiso(currentUser, 'usuarios', 'ver') && (
                    <button
                      onClick={() => setConfigTab('usuarios')}
                      className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                        configTab === 'usuarios'
                          ? 'border-blue-600 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      Usuarios del Sistema
                    </button>
                  )}
                  <button
                    onClick={() => setConfigTab('seguridad')}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                      configTab === 'seguridad'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Seguridad
                  </button>
                  <button
                    onClick={() => setConfigTab('preferencias')}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                      configTab === 'preferencias'
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Preferencias
                  </button>
                </div>
              </div>

              {/* Mi Perfil */}
              {configTab === 'perfil' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Información Personal</h2>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-gray-500 block mb-1">Nombre</label>
                          <p className="text-gray-900 font-medium">{currentUser.nombre}</p>
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 block mb-1">Apellido</label>
                          <p className="text-gray-900 font-medium">{currentUser.apellido}</p>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">Email</label>
                        <p className="text-gray-900 font-medium">{currentUser.email}</p>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">Usuario</label>
                        <p className="text-gray-900 font-medium">@{currentUser.username}</p>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">Rol</label>
                        <span className={`inline-flex px-3 py-1.5 text-xs font-medium rounded-full ${getRolColor(currentUser.rol)}`}>
                          {currentUser.rol}
                        </span>
                      </div>
                    </div>
                    <button className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      Editar Perfil
                    </button>
                  </div>

                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Mis Permisos</h2>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {PERMISOS_DISPONIBLES.map(modulo => {
                        const permisoUsuario = currentUser.permisos.find(p => p.modulo === modulo.modulo);
                        if (!permisoUsuario && currentUser.rol !== 'superadmin') return null;
                        return (
                          <div key={modulo.modulo} className="border border-gray-200 rounded-lg p-3">
                            <p className="text-sm font-medium text-gray-700 mb-2">{modulo.nombre}</p>
                            <div className="flex flex-wrap gap-1">
                              {modulo.acciones.map(accion => {
                                const tieneAccion = currentUser.rol === 'superadmin' || permisoUsuario?.acciones.includes(accion.valor);
                                return (
                                  <span
                                    key={accion.valor}
                                    className={`px-2 py-1 text-xs rounded-full ${
                                      tieneAccion 
                                        ? 'bg-green-100 text-green-700' 
                                        : 'bg-gray-100 text-gray-400'
                                    }`}
                                  >
                                    {accion.nombre}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Usuarios del Sistema */}
              {configTab === 'usuarios' && tienePermiso(currentUser, 'usuarios', 'ver') && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <h2 className="text-lg font-semibold text-gray-900">Usuarios del Sistema</h2>
                    {tienePermiso(currentUser, 'usuarios', 'crear') && (
                      <button
                        onClick={() => setShowNuevoUsuario(true)}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Nuevo usuario</span>
                      </button>
                    )}
                  </div>

                  {/* Filtros */}
                  <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        placeholder="Buscar usuarios..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <select
                      value={userFilter}
                      onChange={(e) => setUserFilter(e.target.value)}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="todos">Todos los usuarios</option>
                      <option value="activo">Activos</option>
                      <option value="inactivo">Inactivos</option>
                      <option value="bloqueado">Bloqueados</option>
                      <option value="superadmin">Super Admin</option>
                      <option value="admin">Admin</option>
                      <option value="editor">Editor</option>
                      <option value="finanzas">Finanzas</option>
                      <option value="academico">Académico</option>
                      <option value="consultor">Consultor</option>
                    </select>
                  </div>

                  {/* Tabla de usuarios */}
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1000px]">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Usuario</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Rol</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Estado</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Último acceso</th>
                            {tienePermiso(currentUser, 'usuarios', 'editar') && (
                              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Acciones</th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {usuariosFiltrados.map(user => (
                            <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                    <span className="text-sm font-semibold text-blue-700">
                                      {user.nombre?.charAt(0) || 'U'}{user.apellido?.charAt(0) || ''}
                                    </span>
                                  </div>
                                  <div>
                                    <p className="text-sm font-semibold text-gray-900">{user.nombre} {user.apellido}</p>
                                    <p className="text-xs text-gray-500">@{user.username}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-700">{user.email}</td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex px-3 py-1.5 text-xs font-medium rounded-full ${getRolColor(user.rol)}`}>
                                  {user.rol}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex px-3 py-1.5 text-xs font-medium rounded-full ${getEstadoColor(user.estado)}`}>
                                  {user.estado}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-600">
                                {user.ultimoAcceso ? new Date(user.ultimoAcceso).toLocaleString() : 'Nunca'}
                              </td>
                              {tienePermiso(currentUser, 'usuarios', 'editar') && (
                                <td className="px-6 py-4">
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => {
                                        setSelectedUser(user);
                                        setShowEditarUsuario(true);
                                      }}
                                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                      title="Editar"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                    {user.estado === 'activo' ? (
                                      <button
                                        onClick={() => handleCambiarEstadoUsuario(user.id, 'inactivo')}
                                        className="p-1.5 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                                        title="Desactivar"
                                      >
                                        <XCircle className="w-4 h-4" />
                                      </button>
                                    ) : user.estado === 'inactivo' ? (
                                      <button
                                        onClick={() => handleCambiarEstadoUsuario(user.id, 'activo')}
                                        className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                        title="Activar"
                                      >
                                        <CheckCircle className="w-4 h-4" />
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() => handleCambiarEstadoUsuario(user.id, 'activo')}
                                        className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                        title="Desbloquear"
                                      >
                                        <Shield className="w-4 h-4" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Seguridad */}
              {configTab === 'seguridad' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Cambiar Contraseña</h2>
                    <form className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña actual</label>
                        <input type="password" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nueva contraseña</label>
                        <input type="password" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar contraseña</label>
                        <input type="password" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                      </div>
                      <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                        Actualizar Contraseña
                      </button>
                    </form>
                  </div>

                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Autenticación de Dos Factores</h2>
                    <p className="text-sm text-gray-600 mb-4">
                      Aumenta la seguridad de tu cuenta habilitando la autenticación de dos factores.
                    </p>
                    <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                      Configurar 2FA
                    </button>
                  </div>
                </div>
              )}

              {/* Preferencias */}
              {configTab === 'preferencias' && (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Preferencias del Sistema</h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-700">Notificaciones por email</p>
                        <p className="text-xs text-gray-500">Recibir alertas y actualizaciones</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-200 peer-checked:bg-blue-600 rounded-full peer after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5"></div>
                      </label>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-700">Modo oscuro</p>
                        <p className="text-xs text-gray-500">Cambiar la apariencia del sistema</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer" 
                          checked={darkMode}
                          onChange={() => setDarkMode(!darkMode)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-checked:bg-blue-600 rounded-full peer after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5"></div>
                      </label>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-700">Idioma</p>
                        <p className="text-xs text-gray-500">Seleccionar idioma de la interfaz</p>
                      </div>
                      <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                        <option>Español</option>
                        <option>Inglés</option>
                        <option>Portugués</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modales existentes (se mantienen igual) */}
      {showNuevoCurso && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Nuevo Curso</h3>
                <button onClick={() => setShowNuevoCurso(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                handleCrearCurso({
                  nombre: formData.get('nombre') as string,
                  codigo: formData.get('codigo') as string,
                  nivel: formData.get('nivel') as string,
                  profesor: formData.get('profesor') as string,
                  horario: formData.get('horario') as string,
                  aula: formData.get('aula') as string,
                  cupo: Number(formData.get('cupo')),
                  precio: Number(formData.get('precio')),
                  fechaInicio: formData.get('fechaInicio') as string,
                  fechaFin: formData.get('fechaFin') as string,
                });
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del curso *</label>
                    <input
                      name="nombre"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: Matemáticas Avanzadas"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Código *</label>
                    <input
                      name="codigo"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: MAT-101"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nivel *</label>
                    <select
                      name="nivel"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Seleccionar nivel</option>
                      <option value="Secundaria">Secundaria</option>
                      <option value="Superior">Superior</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Profesor *</label>
                    <select
                      name="profesor"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Seleccionar profesor</option>
                      {profesores.map(p => (
                        <option key={p.id} value={`${p.nombre} ${p.apellido}`}>
                          {p.nombre} {p.apellido} - {p.especialidad}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Horario *</label>
                    <input
                      name="horario"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: Lun-Mie 10:00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Aula *</label>
                    <input
                      name="aula"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: A-101"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cupo máximo *</label>
                    <input
                      name="cupo"
                      type="number"
                      required
                      min="1"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="30"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Precio *</label>
                    <input
                      name="precio"
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="500.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha inicio</label>
                    <input
                      name="fechaInicio"
                      type="date"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha fin</label>
                    <input
                      name="fechaFin"
                      type="date"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowNuevoCurso(false)}
                    className="flex-1 px-4 py-3 text-base font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-base font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700"
                  >
                    Crear curso
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Curso */}
      {showEditarCurso && selectedCurso && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Editar Curso</h3>
                <button onClick={() => { setShowEditarCurso(false); setSelectedCurso(null); }} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                if (selectedCurso) {
                  handleEditarCurso({
                    ...selectedCurso,
                    nombre: formData.get('nombre') as string,
                    codigo: formData.get('codigo') as string,
                    nivel: formData.get('nivel') as string,
                    profesor: formData.get('profesor') as string,
                    horario: formData.get('horario') as string,
                    aula: formData.get('aula') as string,
                    cupo: Number(formData.get('cupo')),
                    precio: Number(formData.get('precio')),
                    fechaInicio: formData.get('fechaInicio') as string,
                    fechaFin: formData.get('fechaFin') as string,
                    estado: formData.get('estado') as 'activo' | 'inactivo'
                  });
                }
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del curso</label>
                    <input
                      name="nombre"
                      type="text"
                      defaultValue={selectedCurso.nombre}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Código</label>
                    <input
                      name="codigo"
                      type="text"
                      defaultValue={selectedCurso.codigo}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nivel</label>
                    <select
                      name="nivel"
                      defaultValue={selectedCurso.nivel}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Secundaria">Secundaria</option>
                      <option value="Superior">Superior</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Profesor</label>
                    <select
                      name="profesor"
                      defaultValue={selectedCurso.profesor}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {profesores.map(p => (
                        <option key={p.id} value={`${p.nombre} ${p.apellido}`}>
                          {p.nombre} {p.apellido}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Horario</label>
                    <input
                      name="horario"
                      type="text"
                      defaultValue={selectedCurso.horario}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Aula</label>
                    <input
                      name="aula"
                      type="text"
                      defaultValue={selectedCurso.aula}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cupo máximo</label>
                    <input
                      name="cupo"
                      type="number"
                      defaultValue={selectedCurso.cupo}
                      required
                      min="1"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Precio</label>
                    <input
                      name="precio"
                      type="number"
                      defaultValue={selectedCurso.precio}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha inicio</label>
                    <input
                      name="fechaInicio"
                      type="date"
                      defaultValue={selectedCurso.fechaInicio}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha fin</label>
                    <input
                      name="fechaFin"
                      type="date"
                      defaultValue={selectedCurso.fechaFin}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                    <select
                      name="estado"
                      defaultValue={selectedCurso.estado}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="activo">Activo</option>
                      <option value="inactivo">Inactivo</option>
                    </select>
                  </div>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => { setShowEditarCurso(false); setSelectedCurso(null); }}
                    className="flex-1 px-4 py-3 text-base font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-base font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700"
                  >
                    Guardar cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detalle Curso */}
      {showDetalleCurso && selectedCurso && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">{selectedCurso.nombre}</h3>
                <button onClick={() => setShowDetalleCurso(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500">Código</p>
                    <p className="font-medium">{selectedCurso.codigo}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Nivel</p>
                    <p className="font-medium">{selectedCurso.nivel}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Profesor</p>
                    <p className="font-medium">{selectedCurso.profesor}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Horario</p>
                    <p className="font-medium">{selectedCurso.horario}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Aula</p>
                    <p className="font-medium">{selectedCurso.aula}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Cupo</p>
                    <p className="font-medium">{selectedCurso.inscritos}/{selectedCurso.cupo}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Precio</p>
                    <p className="font-medium text-green-600">{formatCurrency(selectedCurso.precio)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Estado</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      selectedCurso.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {selectedCurso.estado}
                    </span>
                  </div>
                </div>

                {/* Lista de alumnos inscritos */}
                <div>
                  <h4 className="font-medium mb-2">Alumnos Inscritos ({selectedCurso.inscritos})</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs">Alumno</th>
                          <th className="px-4 py-2 text-left text-xs">DNI</th>
                          <th className="px-4 py-2 text-left text-xs">Email</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {alumnos.filter(a => a.cursoId === selectedCurso.id).map(alumno => (
                          <tr key={alumno.id}>
                            <td className="px-4 py-2 text-sm">{alumno.nombre} {alumno.apellido}</td>
                            <td className="px-4 py-2 text-sm">{alumno.dni}</td>
                            <td className="px-4 py-2 text-sm">{alumno.email}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  {tienePermiso(currentUser, 'cursos', 'editar') && (
                    <button
                      onClick={() => {
                        setShowDetalleCurso(false);
                        setSelectedCurso(selectedCurso);
                        setShowEditarCurso(true);
                      }}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Editar Curso
                    </button>
                  )}
                  <button
                    onClick={() => setShowDetalleCurso(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nuevo Profesor */}
      {showNuevoProfesor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Nuevo Profesor</h3>
                <button onClick={() => setShowNuevoProfesor(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                handleCrearProfesor({
                  nombre: formData.get('nombre') as string,
                  apellido: formData.get('apellido') as string,
                  email: formData.get('email') as string,
                  telefono: formData.get('telefono') as string,
                  especialidad: formData.get('especialidad') as string,
                  titulo: formData.get('titulo') as string,
                  fechaIngreso: formData.get('fechaIngreso') as string,
                });
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                    <input
                      name="nombre"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Ej: Carlos"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Apellido *</label>
                    <input
                      name="apellido"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Ej: López"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input
                      name="email"
                      type="email"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="profesor@instituto.edu"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono *</label>
                    <input
                      name="telefono"
                      type="tel"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="123-456-7890"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
                    <input
                      name="titulo"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Ej: Doctor en Matemáticas"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Especialidad *</label>
                    <input
                      name="especialidad"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Ej: Matemáticas"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Ingreso</label>
                    <input
                      name="fechaIngreso"
                      type="date"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowNuevoProfesor(false)}
                    className="flex-1 px-4 py-3 text-base font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-base font-medium text-white bg-purple-600 rounded-xl hover:bg-purple-700"
                  >
                    Crear profesor
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Profesor */}
      {showEditarProfesor && selectedProfesor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Editar Profesor</h3>
                <button onClick={() => { setShowEditarProfesor(false); setSelectedProfesor(null); }} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                if (selectedProfesor) {
                  handleEditarProfesor({
                    ...selectedProfesor,
                    nombre: formData.get('nombre') as string,
                    apellido: formData.get('apellido') as string,
                    email: formData.get('email') as string,
                    telefono: formData.get('telefono') as string,
                    especialidad: formData.get('especialidad') as string,
                    titulo: formData.get('titulo') as string,
                    fechaIngreso: formData.get('fechaIngreso') as string,
                    estado: formData.get('estado') as 'activo' | 'inactivo'
                  });
                }
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                    <input
                      name="nombre"
                      type="text"
                      defaultValue={selectedProfesor.nombre}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                    <input
                      name="apellido"
                      type="text"
                      defaultValue={selectedProfesor.apellido}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      name="email"
                      type="email"
                      defaultValue={selectedProfesor.email}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                    <input
                      name="telefono"
                      type="tel"
                      defaultValue={selectedProfesor.telefono}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                    <input
                      name="titulo"
                      type="text"
                      defaultValue={selectedProfesor.titulo}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Especialidad</label>
                    <input
                      name="especialidad"
                      type="text"
                      defaultValue={selectedProfesor.especialidad}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Ingreso</label>
                    <input
                      name="fechaIngreso"
                      type="date"
                      defaultValue={selectedProfesor.fechaIngreso}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                    <select
                      name="estado"
                      defaultValue={selectedProfesor.estado}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="activo">Activo</option>
                      <option value="inactivo">Inactivo</option>
                    </select>
                  </div>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => { setShowEditarProfesor(false); setSelectedProfesor(null); }}
                    className="flex-1 px-4 py-3 text-base font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-base font-medium text-white bg-purple-600 rounded-xl hover:bg-purple-700"
                  >
                    Guardar cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detalle Profesor */}
      {showDetalleProfesor && selectedProfesor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">{selectedProfesor.nombre} {selectedProfesor.apellido}</h3>
                <button onClick={() => setShowDetalleProfesor(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="font-medium">{selectedProfesor.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Teléfono</p>
                    <p className="font-medium">{selectedProfesor.telefono}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Título</p>
                    <p className="font-medium">{selectedProfesor.titulo}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Especialidad</p>
                    <p className="font-medium">{selectedProfesor.especialidad}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Fecha Ingreso</p>
                    <p className="font-medium">{formatDate(selectedProfesor.fechaIngreso)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Cursos</p>
                    <p className="font-medium">{selectedProfesor.cursos} cursos</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Estado</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      selectedProfesor.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {selectedProfesor.estado}
                    </span>
                  </div>
                </div>

                {/* Cursos del profesor */}
                <div>
                  <h4 className="font-medium mb-2">Cursos Asignados</h4>
                  <div className="space-y-2">
                    {cursos.filter(c => c.profesor === `${selectedProfesor.nombre} ${selectedProfesor.apellido}`).map(curso => (
                      <div key={curso.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{curso.nombre}</p>
                          <p className="text-xs text-gray-500">{curso.horario} - {curso.aula}</p>
                        </div>
                        <span className="text-sm text-gray-700">{curso.inscritos}/{curso.cupo} alumnos</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  {tienePermiso(currentUser, 'profesores', 'editar') && (
                    <button
                      onClick={() => {
                        setShowDetalleProfesor(false);
                        setSelectedProfesor(selectedProfesor);
                        setShowEditarProfesor(true);
                      }}
                      className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                    >
                      Editar Profesor
                    </button>
                  )}
                  <button
                    onClick={() => setShowDetalleProfesor(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nuevo Alumno */}
      {showNuevoAlumno && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Nuevo Alumno</h3>
                <button onClick={() => setShowNuevoAlumno(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const cursoId = formData.get('cursoId') as string;
                const cursoSeleccionado = cursos.find(c => c.id === cursoId);
                
                handleCrearAlumno({
                  nombre: formData.get('nombre') as string,
                  apellido: formData.get('apellido') as string,
                  email: formData.get('email') as string,
                  dni: formData.get('dni') as string,
                  telefono: formData.get('telefono') as string,
                  direccion: formData.get('direccion') as string,
                  fechaNacimiento: formData.get('fechaNacimiento') as string,
                  curso: cursoSeleccionado?.nombre || '',
                  cursoId: cursoId,
                });
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                    <input
                      name="nombre"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: Juan"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Apellido *</label>
                    <input
                      name="apellido"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: Pérez"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input
                      name="email"
                      type="email"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="alumno@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">DNI *</label>
                    <input
                      name="dni"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="12345678A"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono *</label>
                    <input
                      name="telefono"
                      type="tel"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="123-456-789"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Nacimiento</label>
                    <input
                      name="fechaNacimiento"
                      type="date"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                    <input
                      name="direccion"
                      type="text"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: Av. Principal 123"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Curso *</label>
                    <select
                      name="cursoId"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Seleccionar curso</option>
                      {cursos.filter(c => c.estado === 'activo').map(curso => (
                        <option key={curso.id} value={curso.id}>
                          {curso.nombre} - {curso.nivel} ({curso.inscritos}/{curso.cupo} cupos)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowNuevoAlumno(false)}
                    className="flex-1 px-4 py-3 text-base font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-base font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700"
                  >
                    Crear alumno
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Alumno */}
      {showEditarAlumno && selectedAlumno && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Editar Alumno</h3>
                <button onClick={() => { setShowEditarAlumno(false); setSelectedAlumno(null); }} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const cursoId = formData.get('cursoId') as string;
                const cursoSeleccionado = cursos.find(c => c.id === cursoId);
                
                if (selectedAlumno) {
                  handleEditarAlumno({
                    ...selectedAlumno,
                    nombre: formData.get('nombre') as string,
                    apellido: formData.get('apellido') as string,
                    email: formData.get('email') as string,
                    dni: formData.get('dni') as string,
                    telefono: formData.get('telefono') as string,
                    direccion: formData.get('direccion') as string,
                    fechaNacimiento: formData.get('fechaNacimiento') as string,
                    curso: cursoSeleccionado?.nombre || '',
                    cursoId: cursoId,
                    estado: formData.get('estado') as 'activo' | 'inactivo' | 'pendiente'
                  });
                }
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                    <input
                      name="nombre"
                      type="text"
                      defaultValue={selectedAlumno.nombre}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                    <input
                      name="apellido"
                      type="text"
                      defaultValue={selectedAlumno.apellido}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      name="email"
                      type="email"
                      defaultValue={selectedAlumno.email}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">DNI</label>
                    <input
                      name="dni"
                      type="text"
                      defaultValue={selectedAlumno.dni}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                    <input
                      name="telefono"
                      type="tel"
                      defaultValue={selectedAlumno.telefono}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Nacimiento</label>
                    <input
                      name="fechaNacimiento"
                      type="date"
                      defaultValue={selectedAlumno.fechaNacimiento}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                    <input
                      name="direccion"
                      type="text"
                      defaultValue={selectedAlumno.direccion}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Curso</label>
                    <select
                      name="cursoId"
                      defaultValue={selectedAlumno.cursoId}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {cursos.map(curso => (
                        <option key={curso.id} value={curso.id}>
                          {curso.nombre} - {curso.nivel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                    <select
                      name="estado"
                      defaultValue={selectedAlumno.estado}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="activo">Activo</option>
                      <option value="inactivo">Inactivo</option>
                      <option value="pendiente">Pendiente</option>
                    </select>
                  </div>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => { setShowEditarAlumno(false); setSelectedAlumno(null); }}
                    className="flex-1 px-4 py-3 text-base font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-base font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700"
                  >
                    Guardar cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detalle Alumno */}
      {showDetalleAlumno && selectedAlumno && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">{selectedAlumno.nombre} {selectedAlumno.apellido}</h3>
                <button onClick={() => setShowDetalleAlumno(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500">DNI</p>
                    <p className="font-medium">{selectedAlumno.dni}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="font-medium">{selectedAlumno.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Teléfono</p>
                    <p className="font-medium">{selectedAlumno.telefono}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Fecha Nacimiento</p>
                    <p className="font-medium">{selectedAlumno.fechaNacimiento || 'No especificada'}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500">Dirección</p>
                    <p className="font-medium">{selectedAlumno.direccion || 'No especificada'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Curso</p>
                    <p className="font-medium">{selectedAlumno.curso}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Fecha Registro</p>
                    <p className="font-medium">{formatDate(selectedAlumno.fechaRegistro)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Estado</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      selectedAlumno.estado === 'activo' ? 'bg-green-100 text-green-700' :
                      selectedAlumno.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {selectedAlumno.estado}
                    </span>
                  </div>
                </div>

                {/* Historial de pagos */}
                <div>
                  <h4 className="font-medium mb-2">Historial de Pagos</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs">Fecha</th>
                          <th className="px-4 py-2 text-left text-xs">Concepto</th>
                          <th className="px-4 py-2 text-left text-xs">Monto</th>
                          <th className="px-4 py-2 text-left text-xs">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {transacciones
                          .filter(t => t.alumnoId === selectedAlumno.id)
                          .map(transaccion => (
                            <tr key={transaccion.id}>
                              <td className="px-4 py-2 text-sm">{formatDate(transaccion.fecha)}</td>
                              <td className="px-4 py-2 text-sm">{transaccion.concepto}</td>
                              <td className="px-4 py-2 text-sm font-medium">{formatCurrency(transaccion.monto)}</td>
                              <td className="px-4 py-2">
                                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getEstadoColor(transaccion.estado)}`}>
                                  {transaccion.estado}
                                </span>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  {tienePermiso(currentUser, 'alumnos', 'editar') && (
                    <button
                      onClick={() => {
                        setShowDetalleAlumno(false);
                        setSelectedAlumno(selectedAlumno);
                        setShowEditarAlumno(true);
                      }}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Editar Alumno
                    </button>
                  )}
                  {tienePermiso(currentUser, 'finanzas', 'crear') && (
                    <button
                      onClick={() => {
                        setShowDetalleAlumno(false);
                        setSelectedAlumno(selectedAlumno);
                        setShowNuevaTransaccion(true);
                      }}
                      className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                    >
                      Registrar Pago
                    </button>
                  )}
                  <button
                    onClick={() => setShowDetalleAlumno(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nueva Transacción */}
      {showNuevaTransaccion && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Nueva Transacción</h3>
                <button onClick={() => setShowNuevaTransaccion(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const alumnoId = formData.get('alumnoId') as string;
                const alumnoSeleccionado = alumnos.find(a => a.id === alumnoId);
                
                handleCrearTransaccion({
                  concepto: formData.get('concepto') as string,
                  monto: Number(formData.get('monto')),
                  tipo: formData.get('tipo') as 'ingreso' | 'gasto',
                  categoria: formData.get('categoria') as string,
                  alumno: alumnoSeleccionado ? `${alumnoSeleccionado.nombre} ${alumnoSeleccionado.apellido}` : undefined,
                  alumnoId: alumnoId || undefined,
                  comprobante: `REC-${new Date().getFullYear()}-${String(transacciones.length + 1).padStart(3, '0')}`,
                  metodoPago: formData.get('metodoPago') as any,
                  estado: 'completado'
                });
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Concepto *</label>
                    <input
                      name="concepto"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Ej: Matrícula Juan Pérez"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Monto *</label>
                    <input
                      name="monto"
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="500.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
                    <select
                      name="tipo"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Seleccionar tipo</option>
                      <option value="ingreso">Ingreso</option>
                      <option value="gasto">Gasto</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Categoría *</label>
                    <select
                      name="categoria"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Seleccionar categoría</option>
                      <option value="matrícula">Matrícula</option>
                      <option value="mensualidad">Mensualidad</option>
                      <option value="salarios">Salarios</option>
                      <option value="material">Material</option>
                      <option value="servicios">Servicios</option>
                      <option value="otros">Otros</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
                    <select
                      name="metodoPago"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Seleccionar método</option>
                      <option value="efectivo">Efectivo</option>
                      <option value="tarjeta">Tarjeta</option>
                      <option value="transferencia">Transferencia</option>
                      <option value="cheque">Cheque</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alumno (opcional)</label>
                    <select
                      name="alumnoId"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Sin alumno</option>
                      {alumnos.map(alumno => (
                        <option key={alumno.id} value={alumno.id}>
                          {alumno.nombre} {alumno.apellido} - {alumno.dni}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowNuevaTransaccion(false)}
                    className="flex-1 px-4 py-3 text-base font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-base font-medium text-white bg-emerald-600 rounded-xl hover:bg-emerald-700"
                  >
                    Crear transacción
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Transacción */}
      {showEditarTransaccion && selectedTransaccion && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Editar Transacción</h3>
                <button onClick={() => { setShowEditarTransaccion(false); setSelectedTransaccion(null); }} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const alumnoId = formData.get('alumnoId') as string;
                const alumnoSeleccionado = alumnos.find(a => a.id === alumnoId);
                
                if (selectedTransaccion) {
                  handleEditarTransaccion({
                    ...selectedTransaccion,
                    concepto: formData.get('concepto') as string,
                    monto: Number(formData.get('monto')),
                    tipo: formData.get('tipo') as 'ingreso' | 'gasto',
                    categoria: formData.get('categoria') as string,
                    alumno: alumnoSeleccionado ? `${alumnoSeleccionado.nombre} ${alumnoSeleccionado.apellido}` : undefined,
                    alumnoId: alumnoId || undefined,
                    metodoPago: formData.get('metodoPago') as any,
                    estado: formData.get('estado') as 'completado' | 'pendiente' | 'anulado'
                  });
                }
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Concepto</label>
                    <input
                      name="concepto"
                      type="text"
                      defaultValue={selectedTransaccion.concepto}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                    <input
                      name="monto"
                      type="number"
                      defaultValue={selectedTransaccion.monto}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                    <select
                      name="tipo"
                      defaultValue={selectedTransaccion.tipo}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="ingreso">Ingreso</option>
                      <option value="gasto">Gasto</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                    <select
                      name="categoria"
                      defaultValue={selectedTransaccion.categoria}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="matrícula">Matrícula</option>
                      <option value="mensualidad">Mensualidad</option>
                      <option value="salarios">Salarios</option>
                      <option value="material">Material</option>
                      <option value="servicios">Servicios</option>
                      <option value="otros">Otros</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
                    <select
                      name="metodoPago"
                      defaultValue={selectedTransaccion.metodoPago || ''}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Seleccionar método</option>
                      <option value="efectivo">Efectivo</option>
                      <option value="tarjeta">Tarjeta</option>
                      <option value="transferencia">Transferencia</option>
                      <option value="cheque">Cheque</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alumno (opcional)</label>
                    <select
                      name="alumnoId"
                      defaultValue={selectedTransaccion.alumnoId || ''}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Sin alumno</option>
                      {alumnos.map(alumno => (
                        <option key={alumno.id} value={alumno.id}>
                          {alumno.nombre} {alumno.apellido}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                    <select
                      name="estado"
                      defaultValue={selectedTransaccion.estado}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="completado">Completado</option>
                      <option value="pendiente">Pendiente</option>
                      <option value="anulado">Anulado</option>
                    </select>
                  </div>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => { setShowEditarTransaccion(false); setSelectedTransaccion(null); }}
                    className="flex-1 px-4 py-3 text-base font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-base font-medium text-white bg-emerald-600 rounded-xl hover:bg-emerald-700"
                  >
                    Guardar cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ver Comprobante */}
      {showComprobante && selectedTransaccion && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-md mx-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">Comprobante de Pago</h3>
                <button onClick={() => setShowComprobante(false)} className="p-1 hover:bg-gray-100 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="border-t border-b border-gray-200 py-4 my-4">
                <div className="text-center mb-4">
                  <p className="text-xl font-bold text-gray-900">ACADEMIA</p>
                  <p className="text-xs text-gray-600">RUC: 123456789-0</p>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Comprobante N°:</span>
                    <span className="font-mono font-medium">{selectedTransaccion.comprobante || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fecha:</span>
                    <span>{formatDate(selectedTransaccion.fecha)} {selectedTransaccion.hora || ''}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Alumno:</span>
                    <span className="font-medium">{selectedTransaccion.alumno || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Concepto:</span>
                    <span>{selectedTransaccion.concepto}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Categoría:</span>
                    <span className="capitalize">{selectedTransaccion.categoria}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Método de Pago:</span>
                    <span className="capitalize">{selectedTransaccion.metodoPago || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between pt-2 mt-2 border-t border-gray-200">
                    <span className="font-bold">Total:</span>
                    <span className={`font-bold text-lg ${selectedTransaccion.tipo === 'ingreso' ? 'text-green-600' : 'text-red-600'}`}>
                      {selectedTransaccion.tipo === 'ingreso' ? '+' : '-'}{formatCurrency(selectedTransaccion.monto)}
                    </span>
                  </div>
                </div>
                
                <div className="text-center mt-4 text-xs text-gray-500">
                  <p>Generado por: {currentUser.nombre} {currentUser.apellido}</p>
                  <p className="mt-2">¡Gracias por su pago!</p>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    alert('Imprimiendo comprobante...');
                    setShowComprobante(false);
                  }}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center justify-center space-x-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir</span>
                </button>
                <button
                  onClick={() => setShowComprobante(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nuevo Usuario */}
      {showNuevoUsuario && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Nuevo Usuario</h3>
                <button onClick={() => setShowNuevoUsuario(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const rolSeleccionado = formData.get('rol') as UserRole;
                
                const permisos: Permiso[] = [];
                
                PERMISOS_DISPONIBLES.forEach(modulo => {
                  const accionesSeleccionadas: PermisoAccion[] = [];
                  modulo.acciones.forEach(accion => {
                    const checkbox = formData.get(`${modulo.modulo}_${accion.valor}`);
                    if (checkbox === 'on') {
                      accionesSeleccionadas.push(accion.valor);
                    }
                  });
                  if (accionesSeleccionadas.length > 0) {
                    permisos.push({
                      modulo: modulo.modulo,
                      acciones: accionesSeleccionadas
                    });
                  }
                });
                
                handleCrearUsuario({
                  nombre: formData.get('nombre') as string,
                  apellido: formData.get('apellido') as string,
                  email: formData.get('email') as string,
                  username: formData.get('username') as string,
                  rol: rolSeleccionado,
                  permisos
                });
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                    <input
                      name="nombre"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: José"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Apellido *</label>
                    <input
                      name="apellido"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Ej: Roque"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input
                      name="email"
                      type="email"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="ejemplo@academia.edu"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de usuario *</label>
                    <input
                      name="username"
                      type="text"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="@usuario"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña *</label>
                    <input
                      name="password"
                      type="password"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rol *</label>
                    <select
                      name="rol"
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Seleccionar rol</option>
                      <option value="superadmin">Super Admin</option>
                      <option value="admin">Administrador</option>
                      <option value="editor">Editor</option>
                      <option value="finanzas">Finanzas</option>
                      <option value="academico">Académico</option>
                      <option value="consultor">Consultor</option>
                    </select>
                  </div>
                </div>

                {/* Permisos individuales */}
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Permisos individuales</h4>
                  <div className="max-h-80 overflow-y-auto border border-gray-200 rounded-xl p-4">
                    {PERMISOS_DISPONIBLES.map(modulo => (
                      <div key={modulo.modulo} className="mb-4 last:mb-0">
                        <h5 className="text-sm font-semibold text-gray-800 mb-2">{modulo.nombre}</h5>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {modulo.acciones.map(accion => (
                            <label key={accion.valor} className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                name={`${modulo.modulo}_${accion.valor}`}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="text-sm text-gray-700">{accion.nombre}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    * Los permisos son independientes del rol. El rol solo determina la interfaz que ve el usuario.
                  </p>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowNuevoUsuario(false)}
                    className="flex-1 px-4 py-3 text-base font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-base font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700"
                  >
                    Crear usuario
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Usuario */}
      {showEditarUsuario && selectedUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Editar Usuario</h3>
                <button onClick={() => { setShowEditarUsuario(false); setSelectedUser(null); }} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const rolSeleccionado = formData.get('rol') as UserRole;
                
                const permisos: Permiso[] = [];
                
                PERMISOS_DISPONIBLES.forEach(modulo => {
                  const accionesSeleccionadas: PermisoAccion[] = [];
                  modulo.acciones.forEach(accion => {
                    const checkbox = formData.get(`${modulo.modulo}_${accion.valor}`);
                    if (checkbox === 'on') {
                      accionesSeleccionadas.push(accion.valor);
                    }
                  });
                  if (accionesSeleccionadas.length > 0) {
                    permisos.push({
                      modulo: modulo.modulo,
                      acciones: accionesSeleccionadas
                    });
                  }
                });
                
                if (selectedUser) {
                  handleEditarUsuario({
                    ...selectedUser,
                    nombre: formData.get('nombre') as string,
                    apellido: formData.get('apellido') as string,
                    email: formData.get('email') as string,
                    username: formData.get('username') as string,
                    rol: rolSeleccionado,
                    estado: formData.get('estado') as 'activo' | 'inactivo' | 'bloqueado',
                    permisos
                  });
                }
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                    <input
                      name="nombre"
                      type="text"
                      defaultValue={selectedUser.nombre}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                    <input
                      name="apellido"
                      type="text"
                      defaultValue={selectedUser.apellido}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      name="email"
                      type="email"
                      defaultValue={selectedUser.email}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de usuario</label>
                    <input
                      name="username"
                      type="text"
                      defaultValue={selectedUser.username}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                    <select
                      name="rol"
                      defaultValue={selectedUser.rol}
                      required
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="superadmin">Super Admin</option>
                      <option value="admin">Administrador</option>
                      <option value="editor">Editor</option>
                      <option value="finanzas">Finanzas</option>
                      <option value="academico">Académico</option>
                      <option value="consultor">Consultor</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                    <select
                      name="estado"
                      defaultValue={selectedUser.estado}
                      className="w-full px-4 py-3 text-base border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="activo">Activo</option>
                      <option value="inactivo">Inactivo</option>
                      <option value="bloqueado">Bloqueado</option>
                    </select>
                  </div>
                </div>

                {/* Permisos individuales */}
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Permisos individuales</h4>
                  <div className="max-h-80 overflow-y-auto border border-gray-200 rounded-xl p-4">
                    {PERMISOS_DISPONIBLES.map(modulo => {
                      const permisoActual = selectedUser.permisos.find(p => p.modulo === modulo.modulo);
                      return (
                        <div key={modulo.modulo} className="mb-4 last:mb-0">
                          <h5 className="text-sm font-semibold text-gray-800 mb-2">{modulo.nombre}</h5>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {modulo.acciones.map(accion => (
                              <label key={accion.valor} className="flex items-center space-x-2">
                                <input
                                  type="checkbox"
                                  name={`${modulo.modulo}_${accion.valor}`}
                                  defaultChecked={selectedUser.rol === 'superadmin' || permisoActual?.acciones.includes(accion.valor)}
                                  disabled={selectedUser.rol === 'superadmin'}
                                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                                />
                                <span className="text-sm text-gray-700">{accion.nombre}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    * Los permisos son independientes del rol. El rol solo determina la interfaz que ve el usuario.
                  </p>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => { setShowEditarUsuario(false); setSelectedUser(null); }}
                    className="flex-1 px-4 py-3 text-base font-medium text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-base font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700"
                  >
                    Guardar cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}