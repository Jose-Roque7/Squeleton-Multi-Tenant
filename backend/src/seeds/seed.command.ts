// src/seeds/seed-permissions.command.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module'; // Cambiado de 'src/app.module' a '../app.module'
import { DataSource } from 'typeorm';
import { Permission } from '../users/entities/permission.entity'; // Cambiado a ruta relativa
import { permissionsData } from './permission.seed'; // Ajusta según donde tengas permissionsData
import { User } from 'src/users/entities/user.entity';
import { hashPassword } from 'src/common/utils/bycriptHas';
import { UserRole } from 'src/common/enums/userRole.enum';
import { UserGene } from 'src/common/enums/userGene.enum';

async function runSeed() {
    console.log('🌱 Iniciando seed de permisos...');
    
    const app = await NestFactory.createApplicationContext(AppModule);
    const dataSource = app.get(DataSource);
    const permissionRepository = dataSource.getRepository(Permission);
    const userRepository = dataSource.getRepository(User);

    try {
        const createUser = userRepository.create({
            user: '2026-1234',
            password: await hashPassword('123456'),
            name: 'Usuario',
            lastName: 'Prueba',
            cellphone: '1234567890',
            role: UserRole.STUDENT,
            gender: UserGene.MALE,
            status: true
        });
        await userRepository.save(createUser);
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
        
        console.log('✅ Seed completado!');
    } catch (error) {
        console.error('❌ Error ejecutando seed:', error);
    } finally {
        await app.close();
    }
}

runSeed();