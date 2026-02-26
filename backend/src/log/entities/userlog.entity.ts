import { ActionLogUser } from "src/common/enums/actionLogUser.enum";
import { Institute } from "src/institute/entities/institute.entity";
import { User } from "src/users/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('UserLogs')
export class UserLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, {nullable: true})
    @JoinColumn({ name: 'userId' })
    user: User;
      
    @Column({ type: 'uuid', nullable: true })
    userId: string;

    @ManyToOne(() => Institute, {nullable: true})
    @JoinColumn({ name: 'instituteId' })
    institute: Institute;
      
    @Column({ type: 'uuid', nullable: true })
    instituteId: string;

    @Column('enum', { enum: ActionLogUser, nullable: false })
    action: ActionLogUser;

    @Column('text')
    description: string;
        
    @CreateDateColumn()
    createdAt: Date;
}