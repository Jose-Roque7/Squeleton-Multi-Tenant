// src/database/seeds/permission.seed.ts
import { DataSource } from 'typeorm';
import { Permission } from '../users/entities/permission.entity';

// Definimos todos los permisos del sistema
export const permissionsData = [
    // Permisos de Admin
    {
        name: 'admin:create',
        description: 'Permite crear administradores'
    },
    {
        name: 'admin:read',
        description: 'Permite ver administradores'
    },
    {
        name: 'admin:update',
        description: 'Permite actualizar administradores'
    },
    {
        name: 'admin:delete',
        description: 'Permite eliminar administradores'
    },
    {
        name: 'admin:manage',
        description: 'Permite gestionar completamente el sistema'
    },
    
    // Permisos de Usuarios
    {
        name: 'user:create',
        description: 'Permite crear usuarios'
    },
    {
        name: 'user:read',
        description: 'Permite ver usuarios'
    },
    {
        name: 'user:update',
        description: 'Permite actualizar usuarios'
    },
    {
        name: 'user:delete',
        description: 'Permite eliminar usuarios'
    },
    
    // Permisos de Pagos (para ATM)
    {
        name: 'payment:create',
        description: 'Permite crear pagos (inscripciones, mensualidades)'
    },
    {
        name: 'payment:read',
        description: 'Permite ver pagos'
    },
    {
        name: 'payment:update',
        description: 'Permite actualizar pagos'
    },
    {
        name: 'payment:process',
        description: 'Permite procesar pagos'
    },
    {
        name: 'payment:refund',
        description: 'Permite reembolsar pagos'
    },
    {
        name: 'payment:delete',
        description: 'Permite eliminar pagos'
    },
    
    // Permisos de Inscripciones
    {
        name: 'enrollment:create',
        description: 'Permite crear inscripciones'
    },
    {
        name: 'enrollment:read',
        description: 'Permite ver inscripciones'
    },
    {
        name: 'enrollment:update',
        description: 'Permite actualizar inscripciones'
    },
    {
        name: 'enrollment:delete',
        description: 'Permite eliminar inscripciones'
    },
    {
        name: 'enrollment:approve',
        description: 'Permite aprobar inscripciones'
    },
    
    // Permisos de Cursos
    {
        name: 'course:create',
        description: 'Permite crear cursos'
    },
    {
        name: 'course:read',
        description: 'Permite ver cursos'
    },
    {
        name: 'course:update',
        description: 'Permite actualizar cursos'
    },
    {
        name: 'course:delete',
        description: 'Permite eliminar cursos'
    },
    {
        name: 'course:assign',
        description: 'Permite asignar profesores a cursos'
    },
    
    // Permisos de Reportes
    {
        name: 'report:view',
        description: 'Permite ver reportes'
    },
    {
        name: 'report:generate',
        description: 'Permite generar reportes'
    },
    {
        name: 'report:export',
        description: 'Permite exportar reportes'
    },
    
    // Permisos de Dashboard
    {
        name: 'dashboard:view',
        description: 'Permite ver el dashboard'
    },
    {
        name: 'dashboard:admin',
        description: 'Permite ver el dashboard de administrador'
    },
    
    // Permisos de Configuración
    {
        name: 'settings:view',
        description: 'Permite ver configuración'
    },
    {
        name: 'settings:update',
        description: 'Permite actualizar configuración'
    }
];

// Seed function para ejecutar el seed
export async function runPermissionSeed(dataSource: DataSource) {
    const permissionRepository = dataSource.getRepository(Permission);
    
    console.log('🌱 Iniciando seed de permisos...');
    
    for (const permissionData of permissionsData) {
        // Verificar si el permiso ya existe
        const existingPermission = await permissionRepository.findOne({
            where: { name: permissionData.name }
        });
        
        if (!existingPermission) {
            // Crear nuevo permiso
            const permission = permissionRepository.create({
                name: permissionData.name,
                description: permissionData.description
            });
            await permissionRepository.save(permission);
        } else {
            console.log(`⏭️ Permiso ya existe: ${permissionData.name}`);
        }
    }
    
    console.log('🌱 Seed de permisos completado!');
}
// yarn seed:permissions