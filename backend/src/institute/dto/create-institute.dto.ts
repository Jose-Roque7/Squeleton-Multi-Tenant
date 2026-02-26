import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { InsitutteCicle } from "src/common/enums/insittuteCicle.enum";

export class CreateInstituteDto {

    @IsString()
    @IsNotEmpty()
    name:string;
    
    @IsString()
    @IsOptional()
    logo:string;
    
    @IsString()
    @IsOptional()
    address:string;

    @IsString()
    @IsNotEmpty()
    siglas:string;
    
    @IsString()
    @IsOptional()
    phone:string;
    
    @IsString()
    @IsOptional()
    rnc:string;
    
    @IsEnum(InsitutteCicle)
    @IsOptional()
    cicles:InsitutteCicle;
}
