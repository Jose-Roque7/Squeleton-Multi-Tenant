import { UserRole } from "src/common/enums/userRole.enum";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserPermission } from "./user-permission.entity";
import { UserGene } from "src/common/enums/userGene.enum";
import { Institute } from "src/institute/entities/institute.entity";

@Entity('Users')
export class User {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'text', unique: true })
    user: string;

    @Column({ type: 'text' })
    password: string;

    @Column({ type: 'text' })
    name: string;

    @Column({ type: 'text' })
    lastName: string;

    @Column({ type: 'text' })
    cellphone: string;
    
    @Column({ type: 'enum', enum: Object.values(UserRole), default: UserRole.STUDENT })
    role: UserRole;

    @Column({ type: 'enum', enum: Object.values(UserGene), default: UserGene.MALE })
    gender: UserGene;

    @Column({ type: 'boolean', default: true })
    status: boolean;

    @OneToMany(() => UserPermission, userPermission => userPermission.user)
    userPermissions: UserPermission[];

    @ManyToOne(() => Institute, {nullable: true})
    @JoinColumn({ name: 'instituteId' })
    institute: Institute;
  
    @Column({ type: 'uuid', nullable: true })
    instituteId: string;

    @Column({ 
        type: 'int', 
        default: 1 
    })
    tokenVersion: number;

    @UpdateDateColumn()
    updatedAt: Date;

    @CreateDateColumn()
    createdAt: Date;
}
