import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsEnum, isInt, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { UserGene } from "src/common/enums/userGene.enum";
import { UserRole } from "src/common/enums/userRole.enum";

export class CreateUserDto {

    @IsString()
    @IsOptional()
    user:string;

    @IsString()
    @IsNotEmpty()
    password:string;

    @IsString()
    @IsNotEmpty()
    name:string;

    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: 'male'})
    gender:UserGene;

    @IsEnum(UserRole)
    @IsNotEmpty()
    @ApiProperty({ example: 'student'})
    role:UserRole;

    @IsString()
    @IsNotEmpty()
    lastName:string;

    @IsString()
    @IsNotEmpty()
    cellphone:string;

    @IsBoolean()
    @IsOptional()
    status:boolean;

    @IsString()
    @IsOptional()
    instituteId?:string;

}
