// user-permission.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, UpdateDateColumn, CreateDateColumn } from "typeorm";
import { User } from "./user.entity";
import { Permission } from "./permission.entity";
import { Institute } from "src/institute/entities/institute.entity";

@Entity('UserPermissions')
export class UserPermission {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    userId: string;

    @Column()
    permissionId: string;

    @ManyToOne(() => User, user => user.userPermissions)
    @JoinColumn({ name: 'userId' })
    user: User;

    @ManyToOne(() => Permission, permission => permission.userPermissions)
    @JoinColumn({ name: 'permissionId' })
    permission: Permission;

    @UpdateDateColumn()
    updatedAt: Date;
    
    @CreateDateColumn()
    createdAt: Date;
}