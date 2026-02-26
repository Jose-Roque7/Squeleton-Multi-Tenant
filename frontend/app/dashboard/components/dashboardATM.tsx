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
  Shield, Key, Globe, Moon, Sun, BellRing, CreditCard,
  Receipt, FileText, UserCheck, ClipboardList, TrendingUp,
  BarChart3, PieChart, Printer, QrCode, Camera, RefreshCw
} from 'lucide-react';
import Cookies from "js-cookie";

interface DashboardATMProps {
  tokenDecoded: Token | null;
}

// Tipos de datos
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
  fechaRegistro: string;
  estado: 'activo' | 'inactivo' | 'pendiente';
  tipoPago: 'efectivo' | 'tarjeta' | 'transferencia' | 'pendiente';
  montoInscripcion: number;
  observaciones?: string;
}

interface Transaccion {
  id: string;
  fecha: string;
  hora: string;
  concepto: string;
  monto: number;
  tipo: 'ingreso' | 'gasto' | 'inscripcion' | 'mensualidad' | 'matricula';
  metodoPago: 'efectivo' | 'tarjeta' | 'transferencia' | 'cheque';
  categoria: string;
  alumnoId?: string;
  alumnoNombre?: string;
  curso?: string;
  comprobante?: string;
  estado: 'completado' | 'pendiente' | 'anulado';
  cajero: string;
  observaciones?: string;
}

interface PagoPendiente {
  id: string;
  alumnoId: string;
  alumnoNombre: string;
  concepto: string;
  monto: number;
  fechaVencimiento: string;
  diasRetraso: number;
  estado: 'pendiente' | 'vencido' | 'pagado';
}

interface InscripcionPendiente {
  id: string;
  alumnoNombre: string;
  alumnoApellido: string;
  dni: string;
  curso: string;
  fechaSolicitud: string;
  estado: 'pendiente' | 'completada' | 'cancelada';
  monto: number;
  observaciones?: string;
}

export default function DashboardATM({ tokenDecoded }: DashboardATMProps) {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [currentModule, setCurrentModule] = useState<string>('cobros');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [fechaActual, setFechaActual] = useState<string>(new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));

  // Estados para filtros
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroMetodoPago, setFiltroMetodoPago] = useState<string>('todos');
  const [filtroPeriodo, setFiltroPeriodo] = useState<string>('hoy');
  const [filtroFechaDesde, setFiltroFechaDesde] = useState<string>('');
  const [filtroFechaHasta, setFiltroFechaHasta] = useState<string>('');
  const [filtroBusquedaAlumno, setFiltroBusquedaAlumno] = useState<string>('');
  const [filtroCursoAlumno, setFiltroCursoAlumno] = useState<string>('todos');
  const [filtroEstadoAlumno, setFiltroEstadoAlumno] = useState<string>('todos');

  // Estados para modales
  const [showNuevoPago, setShowNuevoPago] = useState<boolean>(false);
  const [showNuevaInscripcion, setShowNuevaInscripcion] = useState<boolean>(false);
  const [showDetallePago, setShowDetallePago] = useState<boolean>(false);
  const [showComprobante, setShowComprobante] = useState<boolean>(false);
  const [showBuscarAlumno, setShowBuscarAlumno] = useState<boolean>(false);
  const [showHistorialAlumno, setShowHistorialAlumno] = useState<boolean>(false);
  const [showCorteCaja, setShowCorteCaja] = useState<boolean>(false);
  const [selectedTransaccion, setSelectedTransaccion] = useState<Transaccion | null>(null);
  const [selectedAlumno, setSelectedAlumno] = useState<Alumno | null>(null);

  // Datos del usuario actual (cajero)
  const currentUser = {
    id: '1',
    nombre: tokenDecoded?.userName?.split(' ')[0] || 'Cajero',
    apellido: tokenDecoded?.userName?.split(' ')[1] || '',
    email: tokenDecoded?.user || '',
    rol: 'ATM',
    caja: 'Caja Principal',
    turno: 'Mañana'
  };

  // Datos de ejemplo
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
      fechaRegistro: '2024-01-15', 
      estado: 'activo',
      tipoPago: 'efectivo',
      montoInscripcion: 500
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
      fechaRegistro: '2024-01-20', 
      estado: 'activo',
      tipoPago: 'tarjeta',
      montoInscripcion: 450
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
      fechaRegistro: '2024-01-25', 
      estado: 'pendiente',
      tipoPago: 'pendiente',
      montoInscripcion: 400
    },
  ]);

  const [cursos, setCursos] = useState<string[]>([
    'Matemáticas Avanzadas',
    'Literatura Española',
    'Física Básica',
    'Química General',
    'Historia Universal',
    'Inglés Avanzado'
  ]);

  const [transacciones, setTransacciones] = useState<Transaccion[]>([
    { 
      id: '1', 
      fecha: '2024-02-20', 
      hora: '09:30',
      concepto: 'Inscripción Juan Pérez', 
      monto: 500, 
      tipo: 'inscripcion', 
      metodoPago: 'efectivo',
      categoria: 'inscripción', 
      alumnoId: '1',
      alumnoNombre: 'Juan Pérez',
      curso: 'Matemáticas Avanzadas',
      comprobante: 'REC-2024-001',
      estado: 'completado',
      cajero: 'Carlos Rodríguez'
    },
    { 
      id: '2', 
      fecha: '2024-02-20', 
      hora: '10:15',
      concepto: 'Mensualidad María González', 
      monto: 300, 
      tipo: 'mensualidad', 
      metodoPago: 'tarjeta',
      categoria: 'mensualidad', 
      alumnoId: '2',
      alumnoNombre: 'María González',
      curso: 'Literatura Española',
      comprobante: 'REC-2024-002',
      estado: 'completado',
      cajero: 'Carlos Rodríguez'
    },
    { 
      id: '3', 
      fecha: '2024-02-19', 
      hora: '15:45',
      concepto: 'Matrícula Pedro Ramírez', 
      monto: 400, 
      tipo: 'matricula', 
      metodoPago: 'transferencia',
      categoria: 'matrícula', 
      alumnoId: '3',
      alumnoNombre: 'Pedro Ramírez',
      curso: 'Física Básica',
      comprobante: 'REC-2024-003',
      estado: 'pendiente',
      cajero: 'Carlos Rodríguez'
    },
    { 
      id: '4', 
      fecha: '2024-02-18', 
      hora: '11:20',
      concepto: 'Mensualidad Juan Pérez', 
      monto: 300, 
      tipo: 'mensualidad', 
      metodoPago: 'efectivo',
      categoria: 'mensualidad', 
      alumnoId: '1',
      alumnoNombre: 'Juan Pérez',
      curso: 'Matemáticas Avanzadas',
      comprobante: 'REC-2024-004',
      estado: 'completado',
      cajero: 'Ana Martínez'
    },
    { 
      id: '5', 
      fecha: '2024-02-18', 
      hora: '16:30',
      concepto: 'Inscripción Laura Fernández', 
      monto: 550, 
      tipo: 'inscripcion', 
      metodoPago: 'tarjeta',
      categoria: 'inscripción', 
      alumnoId: '4',
      alumnoNombre: 'Laura Fernández',
      curso: 'Química General',
      comprobante: 'REC-2024-005',
      estado: 'completado',
      cajero: 'Ana Martínez'
    },
  ]);

  const [pagosPendientes, setPagosPendientes] = useState<PagoPendiente[]>([
    {
      id: '1',
      alumnoId: '3',
      alumnoNombre: 'Pedro Ramírez',
      concepto: 'Mensualidad Febrero',
      monto: 300,
      fechaVencimiento: '2024-02-10',
      diasRetraso: 10,
      estado: 'vencido'
    },
    {
      id: '2',
      alumnoId: '4',
      alumnoNombre: 'Ana López',
      concepto: 'Inscripción',
      monto: 450,
      fechaVencimiento: '2024-02-25',
      diasRetraso: 0,
      estado: 'pendiente'
    },
    {
      id: '3',
      alumnoId: '5',
      alumnoNombre: 'Carlos Mendoza',
      concepto: 'Mensualidad Marzo',
      monto: 320,
      fechaVencimiento: '2024-03-05',
      diasRetraso: 0,
      estado: 'pendiente'
    }
  ]);

  const [inscripcionesPendientes, setInscripcionesPendientes] = useState<InscripcionPendiente[]>([
    {
      id: '1',
      alumnoNombre: 'Carlos',
      alumnoApellido: 'Mendoza',
      dni: '98765432D',
      curso: 'Inglés Avanzado',
      fechaSolicitud: '2024-02-20',
      estado: 'pendiente',
      monto: 550
    },
    {
      id: '2',
      alumnoNombre: 'Laura',
      alumnoApellido: 'Fernández',
      dni: '45678901E',
      curso: 'Química General',
      fechaSolicitud: '2024-02-19',
      estado: 'pendiente',
      monto: 480
    }
  ]);

  // Estadísticas del día
  const stats = {
    totalCobros: transacciones
      .filter(t => t.fecha === new Date().toISOString().split('T')[0] && t.estado === 'completado')
      .reduce((sum, t) => sum + t.monto, 0),
    cantidadTransacciones: transacciones
      .filter(t => t.fecha === new Date().toISOString().split('T')[0] && t.estado === 'completado')
      .length,
    efectivo: transacciones
      .filter(t => t.fecha === new Date().toISOString().split('T')[0] && t.metodoPago === 'efectivo' && t.estado === 'completado')
      .reduce((sum, t) => sum + t.monto, 0),
    tarjeta: transacciones
      .filter(t => t.fecha === new Date().toISOString().split('T')[0] && t.metodoPago === 'tarjeta' && t.estado === 'completado')
      .reduce((sum, t) => sum + t.monto, 0),
    transferencia: transacciones
      .filter(t => t.fecha === new Date().toISOString().split('T')[0] && t.metodoPago === 'transferencia' && t.estado === 'completado')
      .reduce((sum, t) => sum + t.monto, 0),
    pendientes: pagosPendientes.length,
    inscripcionesPendientes: inscripcionesPendientes.length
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

  const handleNuevoPago = (pago: Omit<Transaccion, 'id' | 'fecha' | 'hora' | 'cajero' | 'comprobante'>) => {
    const nuevoPago: Transaccion = {
      ...pago,
      id: Date.now().toString(),
      fecha: new Date().toISOString().split('T')[0],
      hora: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      comprobante: `REC-${new Date().getFullYear()}-${String(transacciones.length + 1).padStart(3, '0')}`,
      cajero: `${currentUser.nombre} ${currentUser.apellido}`
    };
    setTransacciones([nuevoPago, ...transacciones]);
    setShowNuevoPago(false);
  };

  const handleNuevaInscripcion = (inscripcion: Omit<Alumno, 'id' | 'fechaRegistro' | 'estado'> & { curso: string, montoInscripcion: number }) => {
    const nuevoAlumno: Alumno = {
      ...inscripcion,
      id: Date.now().toString(),
      fechaRegistro: new Date().toISOString().split('T')[0],
      estado: 'activo'
    };
    setAlumnos([...alumnos, nuevoAlumno]);
    
    // Crear automáticamente la transacción de inscripción
    const nuevaTransaccion: Transaccion = {
      id: (Date.now() + 1).toString(),
      fecha: new Date().toISOString().split('T')[0],
      hora: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      concepto: `Inscripción ${inscripcion.nombre} ${inscripcion.apellido}`,
      monto: inscripcion.montoInscripcion,
      tipo: 'inscripcion',
      metodoPago: inscripcion.tipoPago as any,
      categoria: 'inscripción',
      alumnoId: nuevoAlumno.id,
      alumnoNombre: `${inscripcion.nombre} ${inscripcion.apellido}`,
      curso: inscripcion.curso,
      comprobante: `REC-${new Date().getFullYear()}-${String(transacciones.length + 2).padStart(3, '0')}`,
      estado: 'completado',
      cajero: `${currentUser.nombre} ${currentUser.apellido}`
    };
    setTransacciones([nuevaTransaccion, ...transacciones]);
    
    // Eliminar de pendientes si existe
    setInscripcionesPendientes(inscripcionesPendientes.filter(i => i.dni !== inscripcion.dni));
    setShowNuevaInscripcion(false);
  };

  const handleAnularTransaccion = (id: string) => {
    if (confirm('¿Estás seguro de anular esta transacción? Esta acción no se puede deshacer.')) {
      setTransacciones(transacciones.map(t => 
        t.id === id ? { ...t, estado: 'anulado' } : t
      ));
    }
  };

  const handleImprimirComprobante = (transaccion: Transaccion) => {
    // Simular impresión
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Comprobante ${transaccion.comprobante}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              .comprobante { max-width: 300px; margin: 0 auto; }
              .header { text-align: center; margin-bottom: 20px; }
              .detalle { margin: 20px 0; }
              .firma { margin-top: 30px; text-align: center; }
            </style>
          </head>
          <body>
            <div class="comprobante">
              <div class="header">
                <h2>ACADEMIA</h2>
                <p>RUC: 123456789-0</p>
                <p>Comprobante: ${transaccion.comprobante}</p>
                <p>Fecha: ${transaccion.fecha} ${transaccion.hora}</p>
              </div>
              <div class="detalle">
                <p><strong>Alumno:</strong> ${transaccion.alumnoNombre}</p>
                <p><strong>Concepto:</strong> ${transaccion.concepto}</p>
                <p><strong>Curso:</strong> ${transaccion.curso}</p>
                <p><strong>Método de pago:</strong> ${transaccion.metodoPago}</p>
                <p><strong>Monto:</strong> $${transaccion.monto}</p>
              </div>
              <div class="firma">
                <p>Atendido por: ${transaccion.cajero}</p>
                <p>¡Gracias por su pago!</p>
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleCompletarInscripcion = (inscripcion: InscripcionPendiente) => {
    setSelectedAlumno({
      id: Date.now().toString(),
      nombre: inscripcion.alumnoNombre,
      apellido: inscripcion.alumnoApellido,
      dni: inscripcion.dni,
      email: '',
      telefono: '',
      curso: inscripcion.curso,
      fechaRegistro: new Date().toISOString().split('T')[0],
      estado: 'activo',
      tipoPago: 'pendiente',
      montoInscripcion: inscripcion.monto
    });
    setShowNuevaInscripcion(true);
  };

  const handleRegistrarPagoPendiente = (pago: PagoPendiente) => {
    const alumno = alumnos.find(a => a.id === pago.alumnoId);
    if (alumno) {
      setSelectedAlumno(alumno);
      setShowNuevoPago(true);
    }
  };

  // Filtrar transacciones para historial
  const transaccionesFiltradasHistorial = transacciones.filter(t => {
    const matchesSearch = t.concepto.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         t.alumnoNombre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         t.comprobante?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesMetodo = filtroMetodoPago === 'todos' || t.metodoPago === filtroMetodoPago;
    const matchesEstado = filtroEstado === 'todos' || t.estado === filtroEstado;
    
    let matchesFecha = true;
    if (filtroFechaDesde && filtroFechaHasta) {
      const fechaTrans = new Date(t.fecha);
      const desde = new Date(filtroFechaDesde);
      const hasta = new Date(filtroFechaHasta);
      matchesFecha = fechaTrans >= desde && fechaTrans <= hasta;
    }
    
    return matchesSearch && matchesMetodo && matchesEstado && matchesFecha;
  });

  // Filtrar alumnos
  const alumnosFiltrados = alumnos.filter(a => {
    const matchesSearch = `${a.nombre} ${a.apellido} ${a.dni}`.toLowerCase().includes(filtroBusquedaAlumno.toLowerCase());
    const matchesCurso = filtroCursoAlumno === 'todos' || a.curso === filtroCursoAlumno;
    const matchesEstado = filtroEstadoAlumno === 'todos' || a.estado === filtroEstadoAlumno;
    return matchesSearch && matchesCurso && matchesEstado;
  });

  // Módulos disponibles para ATM
  const modules = [
    { id: 'cobros', name: 'Cobros del Día', icon: CreditCard },
    { id: 'nuevo-pago', name: 'Registrar Pago', icon: Plus },
    { id: 'inscripciones', name: 'Inscripciones', icon: UserPlus },
    { id: 'pendientes', name: 'Pagos Pendientes', icon: Clock },
    { id: 'historial', name: 'Historial', icon: Receipt },
    { id: 'alumnos', name: 'Buscar Alumno', icon: Search },
    { id: 'reportes', name: 'Reportes Rápidos', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header móvil */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">ATM - Caja</span>
          </div>
          
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 active:bg-gray-100 rounded-lg touch-manipulation"
          >
            <Menu className="w-5 h-5" />
          </button>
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
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-lg font-bold text-green-700">
                      {currentUser.nombre?.charAt(0) || 'C'}{currentUser.apellido?.charAt(0) || ''}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{currentUser.nombre} {currentUser.apellido}</p>
                    <p className="text-sm text-gray-500">{currentUser.caja} - {currentUser.turno}</p>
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
                          ? 'bg-green-50 text-green-700 font-medium' 
                          : 'text-gray-700 active:bg-gray-50'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-green-600' : 'text-gray-500'}`} />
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
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <CreditCard className="w-4 h-4 text-white" />
            </div>
            {sidebarOpen && <span className="text-lg font-bold text-gray-900">ATM - Caja</span>}
          </div>
        </div>

        <div className="p-4 border-b border-gray-200">
          <div className={`flex items-center ${sidebarOpen ? 'space-x-3' : 'justify-center'}`}>
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center border-2 border-green-200 flex-shrink-0">
              <span className="text-sm font-bold text-green-700">
                {currentUser.nombre?.charAt(0) || 'C'}{currentUser.apellido?.charAt(0) || ''}
              </span>
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">{currentUser.nombre} {currentUser.apellido}</p>
                <p className="text-xs text-gray-600 mt-0.5">{currentUser.caja} - {currentUser.turno}</p>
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
                    ? 'bg-green-50 text-green-700 border-r-2 border-green-600 font-semibold' 
                    : 'text-gray-700 hover:bg-gray-50'
                } ${!sidebarOpen && 'justify-center'}`}
              >
                <Icon className={`w-5 h-5 ${sidebarOpen ? 'mr-3' : ''} ${isActive ? 'text-green-600' : 'text-gray-500'}`} />
                {sidebarOpen && module.name}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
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
                  placeholder="Buscar alumno, comprobante..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-600 hidden lg:block">{fechaActual}</span>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
                <Bell className="w-5 h-5 text-gray-700" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
            </div>
          </header>
        )}

        {/* Contenido principal */}
        <main className={`p-4 md:p-6 ${isMobile ? 'pt-16' : ''}`}>
          {/* Dashboard principal - Cobros del día */}
          {currentModule === 'cobros' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Cobros del Día</h1>
                <p className="text-base text-gray-600 mt-1 capitalize">{fechaActual}</p>
              </div>

              {/* Tarjetas de resumen */}
              <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1">Total Cobrado</p>
                  <p className="text-xl font-bold text-gray-900">${stats.totalCobros.toLocaleString()}</p>
                  <p className="text-xs text-green-600 mt-1">{stats.cantidadTransacciones} transacciones</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1">Efectivo</p>
                  <p className="text-xl font-bold text-green-600">${stats.efectivo.toLocaleString()}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1">Tarjeta</p>
                  <p className="text-xl font-bold text-blue-600">${stats.tarjeta.toLocaleString()}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1">Transferencia</p>
                  <p className="text-xl font-bold text-purple-600">${stats.transferencia.toLocaleString()}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1">Pagos Pendientes</p>
                  <p className="text-xl font-bold text-orange-600">{stats.pendientes}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1">Inscripciones Pend.</p>
                  <p className="text-xl font-bold text-purple-600">{stats.inscripcionesPendientes}</p>
                </div>
              </div>

              {/* Acciones rápidas */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button
                  onClick={() => setShowNuevoPago(true)}
                  className="bg-green-600 text-white p-4 rounded-xl hover:bg-green-700 transition-colors flex flex-col items-center"
                >
                  <Plus className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Nuevo Pago</span>
                </button>
                <button
                  onClick={() => setShowNuevaInscripcion(true)}
                  className="bg-blue-600 text-white p-4 rounded-xl hover:bg-blue-700 transition-colors flex flex-col items-center"
                >
                  <UserPlus className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Nueva Inscripción</span>
                </button>
                <button
                  onClick={() => {
                    setCurrentModule('alumnos');
                    setFiltroBusquedaAlumno('');
                  }}
                  className="bg-purple-600 text-white p-4 rounded-xl hover:bg-purple-700 transition-colors flex flex-col items-center"
                >
                  <Search className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Buscar Alumno</span>
                </button>
                <button
                  onClick={() => setShowCorteCaja(true)}
                  className="bg-gray-600 text-white p-4 rounded-xl hover:bg-gray-700 transition-colors flex flex-col items-center"
                >
                  <RefreshCw className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Corte de Caja</span>
                </button>
              </div>

              {/* Tabla de transacciones del día */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="font-semibold text-gray-900">Transacciones de Hoy</h2>
                  <div className="flex space-x-2">
                    <select
                      value={filtroMetodoPago}
                      onChange={(e) => setFiltroMetodoPago(e.target.value)}
                      className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="todos">Todos los métodos</option>
                      <option value="efectivo">Efectivo</option>
                      <option value="tarjeta">Tarjeta</option>
                      <option value="transferencia">Transferencia</option>
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Hora</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Comprobante</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Concepto</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Alumno</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Monto</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Método</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Estado</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {transacciones
                        .filter(t => t.fecha === new Date().toISOString().split('T')[0])
                        .map(transaccion => (
                        <tr key={transaccion.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-700">{transaccion.hora}</td>
                          <td className="px-4 py-3 text-sm font-mono text-gray-700">{transaccion.comprobante}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{transaccion.concepto}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{transaccion.alumnoNombre}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-gray-900">${transaccion.monto}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              transaccion.metodoPago === 'efectivo' ? 'bg-green-100 text-green-700' :
                              transaccion.metodoPago === 'tarjeta' ? 'bg-blue-100 text-blue-700' :
                              'bg-purple-100 text-purple-700'
                            }`}>
                              {transaccion.metodoPago}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              transaccion.estado === 'completado' ? 'bg-green-100 text-green-700' :
                              transaccion.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {transaccion.estado}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => {
                                  setSelectedTransaccion(transaccion);
                                  setShowComprobante(true);
                                }}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                title="Ver comprobante"
                              >
                                <FileText className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleImprimirComprobante(transaccion)}
                                className="p-1 text-gray-600 hover:bg-gray-50 rounded"
                                title="Imprimir"
                              >
                                <Printer className="w-4 h-4" />
                              </button>
                              {transaccion.estado === 'completado' && (
                                <button
                                  onClick={() => handleAnularTransaccion(transaccion.id)}
                                  className="p-1 text-red-600 hover:bg-red-50 rounded"
                                  title="Anular"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Módulo de Registrar Pago */}
          {currentModule === 'nuevo-pago' && (
            <div className="max-w-3xl mx-auto">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">Registrar Nuevo Pago</h1>
              
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  handleNuevoPago({
                    concepto: formData.get('concepto') as string,
                    monto: Number(formData.get('monto')),
                    tipo: formData.get('tipo') as any,
                    metodoPago: formData.get('metodoPago') as any,
                    categoria: formData.get('categoria') as string,
                    alumnoId: formData.get('alumnoId') as string,
                    alumnoNombre: formData.get('alumnoNombre') as string,
                    curso: formData.get('curso') as string,
                    estado: 'completado'
                  });
                }}>
                  <div className="space-y-4">
                    {/* Buscador de alumno */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Buscar Alumno</label>
                      <div className="flex space-x-2">
                        <select
                          name="alumnoId"
                          required
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                          onChange={(e) => {
                            const alumno = alumnos.find(a => a.id === e.target.value);
                            if (alumno) {
                              const nombreInput = document.querySelector('input[name="alumnoNombre"]') as HTMLInputElement;
                              const cursoInput = document.querySelector('input[name="curso"]') as HTMLInputElement;
                              if (nombreInput) nombreInput.value = `${alumno.nombre} ${alumno.apellido}`;
                              if (cursoInput) cursoInput.value = alumno.curso;
                            }
                          }}
                        >
                          <option value="">Seleccionar alumno</option>
                          {alumnos.map(a => (
                            <option key={a.id} value={a.id}>{a.nombre} {a.apellido} - {a.dni}</option>
                          ))}
                        </select>
                        <button 
                          type="button"
                          onClick={() => setCurrentModule('alumnos')}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                        >
                          <Search className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Alumno</label>
                        <input
                          name="alumnoNombre"
                          type="text"
                          readOnly
                          required
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Curso</label>
                        <input
                          name="curso"
                          type="text"
                          readOnly
                          required
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Pago</label>
                        <select name="tipo" required className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                          <option value="mensualidad">Mensualidad</option>
                          <option value="matricula">Matrícula</option>
                          <option value="inscripcion">Inscripción</option>
                          <option value="material">Material Didáctico</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Concepto</label>
                        <input
                          name="concepto"
                          type="text"
                          required
                          placeholder="Ej: Mensualidad Febrero 2024"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                        <input
                          name="monto"
                          type="number"
                          required
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
                        <select name="metodoPago" required className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                          <option value="efectivo">Efectivo</option>
                          <option value="tarjeta">Tarjeta de Crédito/Débito</option>
                          <option value="transferencia">Transferencia Bancaria</option>
                          <option value="cheque">Cheque</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                        <select name="categoria" required className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                          <option value="mensualidad">Mensualidad</option>
                          <option value="matrícula">Matrícula</option>
                          <option value="inscripción">Inscripción</option>
                          <option value="material">Material</option>
                          <option value="otros">Otros</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex space-x-3">
                        <button
                          type="button"
                          onClick={() => setCurrentModule('cobros')}
                          className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                          Registrar Pago
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Módulo de Inscripciones */}
          {currentModule === 'inscripciones' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Inscripciones</h1>
                <button
                  onClick={() => setShowNuevaInscripcion(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Nueva Inscripción</span>
                </button>
              </div>

              {/* Inscripciones pendientes */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200 bg-yellow-50">
                  <h2 className="font-semibold text-yellow-800">Inscripciones Pendientes ({inscripcionesPendientes.length})</h2>
                </div>
                <div className="divide-y divide-gray-200">
                  {inscripcionesPendientes.map(inscripcion => (
                    <div key={inscripcion.id} className="p-4 hover:bg-gray-50">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{inscripcion.alumnoNombre} {inscripcion.alumnoApellido}</p>
                          <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-600">
                            <span>DNI: {inscripcion.dni}</span>
                            <span>Curso: {inscripcion.curso}</span>
                            <span>Fecha: {inscripcion.fechaSolicitud}</span>
                            <span className="font-semibold text-green-600">${inscripcion.monto}</span>
                          </div>
                        </div>
                        <div className="flex space-x-2 mt-3 md:mt-0">
                          <button 
                            onClick={() => handleCompletarInscripcion(inscripcion)}
                            className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                          >
                            Completar Inscripción
                          </button>
                          <button className="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50">
                            Ver Detalles
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {inscripcionesPendientes.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                      No hay inscripciones pendientes
                    </div>
                  )}
                </div>
              </div>

              {/* Últimas inscripciones completadas */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <h2 className="font-semibold text-gray-900">Últimas Inscripciones</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Fecha</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Alumno</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">DNI</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Curso</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Monto</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {alumnos.slice(0, 5).map(alumno => (
                        <tr key={alumno.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-700">{alumno.fechaRegistro}</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{alumno.nombre} {alumno.apellido}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{alumno.dni}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{alumno.curso}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-gray-900">${alumno.montoInscripcion}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              alumno.estado === 'activo' ? 'bg-green-100 text-green-700' : 
                              alumno.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {alumno.estado}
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

          {/* Módulo de Pagos Pendientes */}
          {currentModule === 'pendientes' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Pagos Pendientes</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pagosPendientes.map(pago => (
                  <div key={pago.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-gray-900">{pago.alumnoNombre}</p>
                        <p className="text-sm text-gray-600 mt-1">{pago.concepto}</p>
                        <div className="flex items-center space-x-3 mt-2">
                          <span className="text-xs text-gray-500">Vence: {pago.fechaVencimiento}</span>
                          {pago.diasRetraso > 0 && (
                            <span className="text-xs text-red-600 font-medium">{pago.diasRetraso} días de retraso</span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-gray-900">${pago.monto}</p>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full mt-2 ${
                          pago.estado === 'vencido' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {pago.estado}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-4">
                      <button 
                        onClick={() => handleRegistrarPagoPendiente(pago)}
                        className="flex-1 px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                      >
                        Registrar Pago
                      </button>
                      <button className="px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50">
                        Ver Alumno
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Módulo de Historial */}
          {currentModule === 'historial' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Historial de Transacciones</h1>
              
              {/* Filtros avanzados */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Fecha desde</label>
                    <input
                      type="date"
                      value={filtroFechaDesde}
                      onChange={(e) => setFiltroFechaDesde(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Fecha hasta</label>
                    <input
                      type="date"
                      value={filtroFechaHasta}
                      onChange={(e) => setFiltroFechaHasta(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Método de pago</label>
                    <select 
                      value={filtroMetodoPago}
                      onChange={(e) => setFiltroMetodoPago(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="todos">Todos</option>
                      <option value="efectivo">Efectivo</option>
                      <option value="tarjeta">Tarjeta</option>
                      <option value="transferencia">Transferencia</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Estado</label>
                    <select 
                      value={filtroEstado}
                      onChange={(e) => setFiltroEstado(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="todos">Todos</option>
                      <option value="completado">Completado</option>
                      <option value="pendiente">Pendiente</option>
                      <option value="anulado">Anulado</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end mt-4">
                  <button className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">
                    Aplicar Filtros
                  </button>
                </div>
              </div>

              {/* Resumen del período */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1">Total del Período</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${transaccionesFiltradasHistorial
                      .filter(t => t.estado === 'completado')
                      .reduce((sum, t) => sum + t.monto, 0)
                      .toLocaleString()}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1">Transacciones</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {transaccionesFiltradasHistorial.filter(t => t.estado === 'completado').length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1">Método más usado</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {(() => {
                      const metodos = transaccionesFiltradasHistorial
                        .filter(t => t.estado === 'completado')
                        .reduce((acc, t) => {
                          acc[t.metodoPago] = (acc[t.metodoPago] || 0) + 1;
                          return acc;
                        }, {} as Record<string, number>);
                      
                      return Object.entries(metodos).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';
                    })()}
                  </p>
                </div>
              </div>

              {/* Tabla de historial */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <h2 className="font-semibold text-gray-900">Todas las Transacciones</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px]">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Fecha/Hora</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Comprobante</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Alumno</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Concepto</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Monto</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Método</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Estado</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Cajero</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {transaccionesFiltradasHistorial.map(transaccion => (
                        <tr key={transaccion.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-700">
                            {transaccion.fecha}<br />
                            <span className="text-xs text-gray-500">{transaccion.hora}</span>
                          </td>
                          <td className="px-4 py-3 text-sm font-mono text-gray-700">{transaccion.comprobante}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{transaccion.alumnoNombre}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{transaccion.concepto}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-gray-900">${transaccion.monto}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              transaccion.metodoPago === 'efectivo' ? 'bg-green-100 text-green-700' :
                              transaccion.metodoPago === 'tarjeta' ? 'bg-blue-100 text-blue-700' :
                              'bg-purple-100 text-purple-700'
                            }`}>
                              {transaccion.metodoPago}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              transaccion.estado === 'completado' ? 'bg-green-100 text-green-700' :
                              transaccion.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {transaccion.estado}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700">{transaccion.cajero}</td>
                          <td className="px-4 py-3">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => {
                                  setSelectedTransaccion(transaccion);
                                  setShowComprobante(true);
                                }}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                title="Ver comprobante"
                              >
                                <FileText className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleImprimirComprobante(transaccion)}
                                className="p-1 text-gray-600 hover:bg-gray-50 rounded"
                                title="Reimprimir"
                              >
                                <Printer className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Paginación */}
                <div className="p-4 border-t border-gray-200 flex justify-between items-center">
                  <p className="text-sm text-gray-600">Mostrando 1-{transaccionesFiltradasHistorial.length} de {transaccionesFiltradasHistorial.length} resultados</p>
                  <div className="flex space-x-2">
                    <button className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Anterior</button>
                    <button className="px-3 py-1 bg-green-600 text-white rounded-lg text-sm">1</button>
                    <button className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">2</button>
                    <button className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">3</button>
                    <button className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Siguiente</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Módulo de Buscar Alumno */}
          {currentModule === 'alumnos' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Buscar Alumno</h1>
              
              {/* Buscador avanzado */}
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Buscar por nombre, apellido o DNI..."
                        value={filtroBusquedaAlumno}
                        onChange={(e) => setFiltroBusquedaAlumno(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-4 mt-4">
                  <select 
                    value={filtroCursoAlumno}
                    onChange={(e) => setFiltroCursoAlumno(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="todos">Todos los cursos</option>
                    {cursos.map(curso => (
                      <option key={curso} value={curso}>{curso}</option>
                    ))}
                  </select>
                  <select 
                    value={filtroEstadoAlumno}
                    onChange={(e) => setFiltroEstadoAlumno(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="todos">Todos los estados</option>
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                    <option value="pendiente">Pendiente</option>
                  </select>
                </div>
              </div>

              {/* Resultados de búsqueda */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="font-semibold text-gray-900">Resultados ({alumnosFiltrados.length} encontrados)</h2>
                  <button className="text-sm text-green-600 hover:text-green-700">
                    Exportar lista
                  </button>
                </div>
                
                <div className="divide-y divide-gray-200">
                  {alumnosFiltrados.map(alumno => (
                    <div key={alumno.id} className="p-4 hover:bg-gray-50">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-bold text-blue-700">
                                {alumno.nombre.charAt(0)}{alumno.apellido.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{alumno.nombre} {alumno.apellido}</p>
                              <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-600">
                                <span>DNI: {alumno.dni}</span>
                                <span>•</span>
                                <span>{alumno.curso}</span>
                                <span>•</span>
                                <span>Tel: {alumno.telefono}</span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Información adicional */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 ml-13">
                            <div>
                              <p className="text-xs text-gray-500">Estado</p>
                              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full mt-1 ${
                                alumno.estado === 'activo' ? 'bg-green-100 text-green-700' :
                                alumno.estado === 'inactivo' ? 'bg-gray-100 text-gray-700' :
                                'bg-yellow-100 text-yellow-700'
                              }`}>
                                {alumno.estado}
                              </span>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Último pago</p>
                              <p className="text-sm font-medium text-gray-900">
                                {transacciones
                                  .filter(t => t.alumnoId === alumno.id && t.estado === 'completado')
                                  .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())[0]?.fecha || 'Sin pagos'}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Próximo pago</p>
                              <p className="text-sm font-medium text-gray-900">15/03/2024</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Deuda</p>
                              <p className="text-sm font-medium text-red-600">
                                ${pagosPendientes
                                  .filter(p => p.alumnoId === alumno.id)
                                  .reduce((sum, p) => sum + p.monto, 0)}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2 mt-3 md:mt-0">
                          <button
                            onClick={() => {
                              setSelectedAlumno(alumno);
                              setShowNuevoPago(true);
                            }}
                            className="px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                          >
                            Registrar Pago
                          </button>
                          <button 
                            onClick={() => {
                              setSelectedAlumno(alumno);
                              setShowHistorialAlumno(true);
                            }}
                            className="px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50"
                          >
                            Ver Historial
                          </button>
                        </div>
                      </div>
                      
                      {/* Historial rápido de pagos */}
                      <div className="mt-4 bg-gray-50 rounded-lg p-3">
                        <p className="text-xs font-medium text-gray-700 mb-2">Últimos pagos</p>
                        <div className="flex flex-wrap gap-4 text-xs">
                          {transacciones
                            .filter(t => t.alumnoId === alumno.id && t.estado === 'completado')
                            .slice(0, 3)
                            .map(t => (
                              <span key={t.id} className="text-gray-600">
                                {t.fecha} - {t.concepto} - ${t.monto}
                              </span>
                            ))}
                          {transacciones.filter(t => t.alumnoId === alumno.id && t.estado === 'completado').length === 0 && (
                            <span className="text-gray-500">No hay pagos registrados</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Módulo de Reportes Rápidos */}
          {currentModule === 'reportes' && (
            <div className="space-y-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Reportes Rápidos</h1>
              
              {/* Tarjetas de reportes predefinidos */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Reporte Diario</h3>
                  <p className="text-sm text-gray-600 mb-4">Resumen de ventas del día, métodos de pago y transacciones</p>
                  <button className="text-green-600 text-sm font-medium hover:text-green-700">
                    Generar reporte →
                  </button>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <PieChart className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Métodos de Pago</h3>
                  <p className="text-sm text-gray-600 mb-4">Distribución de pagos por método (efectivo, tarjeta, transferencia)</p>
                  <button className="text-green-600 text-sm font-medium hover:text-green-700">
                    Generar reporte →
                  </button>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                    <Clock className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Pagos Pendientes</h3>
                  <p className="text-sm text-gray-600 mb-4">Listado de alumnos con pagos vencidos y próximos a vencer</p>
                  <button className="text-green-600 text-sm font-medium hover:text-green-700">
                    Generar reporte →
                  </button>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                    <UserPlus className="w-6 h-6 text-orange-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Nuevas Inscripciones</h3>
                  <p className="text-sm text-gray-600 mb-4">Estadísticas de inscripciones por período y curso</p>
                  <button className="text-green-600 text-sm font-medium hover:text-green-700">
                    Generar reporte →
                  </button>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                    <BarChart3 className="w-6 h-6 text-red-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Morosidad</h3>
                  <p className="text-sm text-gray-600 mb-4">Análisis de alumnos con pagos atrasados y montos adeudados</p>
                  <button className="text-green-600 text-sm font-medium hover:text-green-700">
                    Generar reporte →
                  </button>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                    <Download className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Exportar Datos</h3>
                  <p className="text-sm text-gray-600 mb-4">Exportar transacciones a Excel, PDF o CSV</p>
                  <button className="text-green-600 text-sm font-medium hover:text-green-700">
                    Exportar →
                  </button>
                </div>
              </div>

              {/* Reporte rápido del día */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Resumen del Día</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-gray-500">Total Ventas</p>
                    <p className="text-2xl font-bold text-gray-900">${stats.totalCobros}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Transacciones</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.cantidadTransacciones}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Ticket Promedio</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ${stats.cantidadTransacciones > 0 ? (stats.totalCobros / stats.cantidadTransacciones).toFixed(2) : 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Efectivo en Caja</p>
                    <p className="text-2xl font-bold text-green-600">${stats.efectivo}</p>
                  </div>
                </div>
                
                {/* Gráfico de barras simple */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <span className="w-20 text-sm text-gray-600">Efectivo</span>
                    <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500 rounded-full" 
                        style={{ width: `${stats.totalCobros > 0 ? (stats.efectivo / stats.totalCobros) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="w-16 text-right text-sm text-gray-700">${stats.efectivo}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-20 text-sm text-gray-600">Tarjeta</span>
                    <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full" 
                        style={{ width: `${stats.totalCobros > 0 ? (stats.tarjeta / stats.totalCobros) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="w-16 text-right text-sm text-gray-700">${stats.tarjeta}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-20 text-sm text-gray-600">Transferencia</span>
                    <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-purple-500 rounded-full" 
                        style={{ width: `${stats.totalCobros > 0 ? (stats.transferencia / stats.totalCobros) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="w-16 text-right text-sm text-gray-700">${stats.transferencia}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modal Nuevo Pago */}
      {showNuevoPago && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Registrar Nuevo Pago</h3>
                <button onClick={() => setShowNuevoPago(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                handleNuevoPago({
                  concepto: formData.get('concepto') as string,
                  monto: Number(formData.get('monto')),
                  tipo: formData.get('tipo') as any,
                  metodoPago: formData.get('metodoPago') as any,
                  categoria: formData.get('categoria') as string,
                  alumnoId: selectedAlumno?.id || formData.get('alumnoId') as string,
                  alumnoNombre: selectedAlumno ? `${selectedAlumno.nombre} ${selectedAlumno.apellido}` : formData.get('alumnoNombre') as string,
                  curso: selectedAlumno?.curso || formData.get('curso') as string,
                  estado: 'completado'
                });
                setSelectedAlumno(null);
              }}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alumno</label>
                    {selectedAlumno ? (
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium">{selectedAlumno.nombre} {selectedAlumno.apellido}</p>
                          <p className="text-sm text-gray-600">{selectedAlumno.curso} - {selectedAlumno.dni}</p>
                        </div>
                        <button 
                          type="button"
                          onClick={() => setSelectedAlumno(null)}
                          className="text-sm text-red-600 hover:text-red-700"
                        >
                          Cambiar
                        </button>
                      </div>
                    ) : (
                      <select
                        name="alumnoId"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        onChange={(e) => {
                          const alumno = alumnos.find(a => a.id === e.target.value);
                          if (alumno) {
                            setSelectedAlumno(alumno);
                          }
                        }}
                      >
                        <option value="">Seleccionar alumno</option>
                        {alumnos.map(a => (
                          <option key={a.id} value={a.id}>{a.nombre} {a.apellido} - {a.dni}</option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Pago</label>
                      <select name="tipo" required className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                        <option value="mensualidad">Mensualidad</option>
                        <option value="matricula">Matrícula</option>
                        <option value="inscripcion">Inscripción</option>
                        <option value="material">Material Didáctico</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Concepto</label>
                      <input
                        name="concepto"
                        type="text"
                        required
                        placeholder="Ej: Mensualidad Febrero 2024"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Monto</label>
                      <input
                        name="monto"
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
                      <select name="metodoPago" required className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                        <option value="efectivo">Efectivo</option>
                        <option value="tarjeta">Tarjeta de Crédito/Débito</option>
                        <option value="transferencia">Transferencia Bancaria</option>
                        <option value="cheque">Cheque</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                      <select name="categoria" required className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                        <option value="mensualidad">Mensualidad</option>
                        <option value="matrícula">Matrícula</option>
                        <option value="inscripción">Inscripción</option>
                        <option value="material">Material</option>
                        <option value="otros">Otros</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Curso</label>
                      <input
                        name="curso"
                        type="text"
                        value={selectedAlumno?.curso || ''}
                        readOnly
                        required
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowNuevoPago(false);
                        setSelectedAlumno(null);
                      }}
                      className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Registrar Pago
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nueva Inscripción */}
      {showNuevaInscripcion && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Nueva Inscripción</h3>
                <button onClick={() => setShowNuevaInscripcion(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                handleNuevaInscripcion({
                  nombre: formData.get('nombre') as string,
                  apellido: formData.get('apellido') as string,
                  email: formData.get('email') as string,
                  dni: formData.get('dni') as string,
                  telefono: formData.get('telefono') as string,
                  direccion: formData.get('direccion') as string,
                  fechaNacimiento: formData.get('fechaNacimiento') as string,
                  curso: formData.get('curso') as string,
                  tipoPago: formData.get('tipoPago') as any,
                  montoInscripcion: Number(formData.get('montoInscripcion')),
                  observaciones: formData.get('observaciones') as string
                });
              }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                    <input name="nombre" type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Apellido *</label>
                    <input name="apellido" type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">DNI *</label>
                    <input name="dni" type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input name="email" type="email" required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono *</label>
                    <input name="telefono" type="tel" required className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Nacimiento</label>
                    <input name="fechaNacimiento" type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                    <input name="direccion" type="text" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Curso *</label>
                    <select name="curso" required className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                      <option value="">Seleccionar curso</option>
                      {cursos.map(curso => (
                        <option key={curso} value={curso}>{curso}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Monto Inscripción *</label>
                    <input name="montoInscripcion" type="number" required min="0" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago *</label>
                    <select name="tipoPago" required className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                      <option value="efectivo">Efectivo</option>
                      <option value="tarjeta">Tarjeta</option>
                      <option value="transferencia">Transferencia</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
                    <textarea name="observaciones" rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-lg"></textarea>
                  </div>
                </div>

                <div className="flex space-x-3 mt-8">
                  <button type="button" onClick={() => setShowNuevaInscripcion(false)} className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                    Cancelar
                  </button>
                  <button type="submit" className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                    Completar Inscripción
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
                    <span className="font-mono font-medium">{selectedTransaccion.comprobante}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fecha:</span>
                    <span>{selectedTransaccion.fecha} {selectedTransaccion.hora}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Alumno:</span>
                    <span className="font-medium">{selectedTransaccion.alumnoNombre}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Concepto:</span>
                    <span>{selectedTransaccion.concepto}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Curso:</span>
                    <span>{selectedTransaccion.curso}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Método de Pago:</span>
                    <span className="capitalize">{selectedTransaccion.metodoPago}</span>
                  </div>
                  <div className="flex justify-between pt-2 mt-2 border-t border-gray-200">
                    <span className="font-bold">Total:</span>
                    <span className="font-bold text-lg">${selectedTransaccion.monto}</span>
                  </div>
                </div>
                
                <div className="text-center mt-4 text-xs text-gray-500">
                  <p>Atendido por: {selectedTransaccion.cajero}</p>
                  <p className="mt-2">¡Gracias por su pago!</p>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    handleImprimirComprobante(selectedTransaccion);
                    setShowComprobante(false);
                  }}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center space-x-2"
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

      {/* Modal Corte de Caja */}
      {showCorteCaja && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-md mx-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">Corte de Caja</h3>
                <button onClick={() => setShowCorteCaja(false)} className="p-1 hover:bg-gray-100 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Fecha del corte</p>
                  <p className="font-semibold">{new Date().toLocaleDateString('es-ES')}</p>
                </div>
                
                <div className="border-t border-b border-gray-200 py-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Total efectivo:</span>
                    <span className="font-semibold text-green-600">${stats.efectivo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total tarjeta:</span>
                    <span className="font-semibold text-blue-600">${stats.tarjeta}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total transferencia:</span>
                    <span className="font-semibold text-purple-600">${stats.transferencia}</span>
                  </div>
                  <div className="flex justify-between pt-2 mt-2 border-t border-gray-200">
                    <span className="font-bold">Total general:</span>
                    <span className="font-bold text-lg">${stats.totalCobros}</span>
                  </div>
                </div>
                
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Transacciones:</span>
                  <span>{stats.cantidadTransacciones}</span>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => {
                    alert('Corte de caja realizado con éxito');
                    setShowCorteCaja(false);
                  }}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Realizar Corte
                </button>
                <button
                  onClick={() => setShowCorteCaja(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Historial de Alumno */}
      {showHistorialAlumno && selectedAlumno && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full rounded-xl max-w-2xl mx-auto max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">
                  Historial de {selectedAlumno.nombre} {selectedAlumno.apellido}
                </h3>
                <button onClick={() => setShowHistorialAlumno(false)} className="p-1 hover:bg-gray-100 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                {/* Información del alumno */}
                <div className="bg-gray-50 p-4 rounded-lg grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">DNI</p>
                    <p className="font-medium">{selectedAlumno.dni}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Curso</p>
                    <p className="font-medium">{selectedAlumno.curso}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="font-medium">{selectedAlumno.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Teléfono</p>
                    <p className="font-medium">{selectedAlumno.telefono}</p>
                  </div>
                </div>

                {/* Resumen de pagos */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-green-50 p-3 rounded-lg text-center">
                    <p className="text-xs text-gray-600">Total Pagado</p>
                    <p className="text-lg font-bold text-green-600">
                      ${transacciones
                        .filter(t => t.alumnoId === selectedAlumno.id && t.estado === 'completado')
                        .reduce((sum, t) => sum + t.monto, 0)}
                    </p>
                  </div>
                  <div className="bg-yellow-50 p-3 rounded-lg text-center">
                    <p className="text-xs text-gray-600">Pagos Realizados</p>
                    <p className="text-lg font-bold text-yellow-600">
                      {transacciones.filter(t => t.alumnoId === selectedAlumno.id && t.estado === 'completado').length}
                    </p>
                  </div>
                  <div className="bg-red-50 p-3 rounded-lg text-center">
                    <p className="text-xs text-gray-600">Deuda Actual</p>
                    <p className="text-lg font-bold text-red-600">
                      ${pagosPendientes
                        .filter(p => p.alumnoId === selectedAlumno.id)
                        .reduce((sum, p) => sum + p.monto, 0)}
                    </p>
                  </div>
                </div>

                {/* Tabla de historial */}
                <div>
                  <h4 className="font-medium mb-2">Historial de Pagos</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs">Fecha</th>
                          <th className="px-4 py-2 text-left text-xs">Concepto</th>
                          <th className="px-4 py-2 text-left text-xs">Monto</th>
                          <th className="px-4 py-2 text-left text-xs">Método</th>
                          <th className="px-4 py-2 text-left text-xs">Comprobante</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {transacciones
                          .filter(t => t.alumnoId === selectedAlumno.id && t.estado === 'completado')
                          .map(t => (
                            <tr key={t.id}>
                              <td className="px-4 py-2 text-sm">{t.fecha}</td>
                              <td className="px-4 py-2 text-sm">{t.concepto}</td>
                              <td className="px-4 py-2 text-sm font-medium">${t.monto}</td>
                              <td className="px-4 py-2 text-sm capitalize">{t.metodoPago}</td>
                              <td className="px-4 py-2 text-sm font-mono">{t.comprobante}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowHistorialAlumno(false);
                    setShowNuevoPago(true);
                  }}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Registrar Nuevo Pago
                </button>
                <button
                  onClick={() => setShowHistorialAlumno(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}