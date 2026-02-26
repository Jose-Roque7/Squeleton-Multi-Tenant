import { InsitutteCicle } from "src/common/enums/insittuteCicle.enum";
import { Column, CreateDateColumn, PrimaryGeneratedColumn, UpdateDateColumn, Entity } from 'typeorm';

@Entity('Institutes')
export class Institute {
 
    @PrimaryGeneratedColumn('uuid')
    id:string;

    @Column({type: 'text'})
    name:string;

    @Column({type: 'text', nullable: true})
    logo:string;

    @Column({type: 'text', nullable: true})
    address:string;

    @Column({type: 'text'})
    siglas:string;

    @Column({type: 'text', nullable: true})
    phone:string;

    @Column({type: 'text', nullable: true})
    rnc:string;

    @Column({type: 'enum', enum: InsitutteCicle, default: InsitutteCicle.CICLE_1})
    cicles:InsitutteCicle;

    @Column({type: 'text', nullable: true})
    urlInstitute:string;

    @UpdateDateColumn()
    updatedAt: Date;
    
    @CreateDateColumn()
    createdAt: Date;

}
