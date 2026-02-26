import { IsNotEmpty, IsUUID } from "class-validator";


export class AsingPermissionDto {
    @IsUUID()
    @IsNotEmpty()
    userId: string;

    @IsUUID()
    @IsNotEmpty()
    permissionId: string;
}