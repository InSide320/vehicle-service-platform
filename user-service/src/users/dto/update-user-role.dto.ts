import { PartialType } from "@nestjs/mapped-types";
import { CreateUserDto } from "./create-user.dto.js";
import { Role } from "../../generated/prisma/client.js";
import { IsEnum } from "class-validator";

export class UpdateUserRoleDto extends PartialType(CreateUserDto) {
	@IsEnum(Role)
	Role!: Role;
}
