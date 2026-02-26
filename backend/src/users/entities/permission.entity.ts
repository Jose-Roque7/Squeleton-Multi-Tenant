import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { UserPermission } from "./user-permission.entity";

@Entity('Permissions')
export class Permission {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    name: string;

    @Column()
    description: string; 

    @OneToMany(() => UserPermission, userPermission => userPermission.permission)
    userPermissions: UserPermission[];
}