import {
	Body,
	Controller,
	Delete,
	ForbiddenException,
	Get,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	UseGuards,
} from "@nestjs/common";
import { UsersService } from "./users.service.js";
import { UpdateUserEmailDto } from "./dto/update-user-email.dto.js";
import { UpdateUserPasswordDto } from "./dto/update-user-password.dto.js";
import { CreateVehicleDto } from "./dto/create-vehicle.dto.js";
import { UpdateVehicleDto } from "./dto/update-vehicle.dto.js";
import { CurrentUser } from "@nestjs/authentication";
import { User } from "./user.js";
import { UpdateUserRoleDto } from "./dto/update-user-role.dto.js";
import { Roles } from "../common/decorators/roles.decorator.js";
import { Role } from "../generated/prisma/client.js";
import { RolesGuard } from "../common/guards/roles.guard.js";

@Controller("users")
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@Get()
	findAll() {
		return this.usersService.findAll();
	}

	@Get("/with-vehicles")
	findAllWithVehicles() {
		return this.usersService.findAllWithVehicles();
	}

	@Patch("me/email")
	updateEmail(@CurrentUser() user: User, @Body() dto: UpdateUserEmailDto) {
		return this.usersService.updateEmail(user.id, dto.email);
	}

	@Patch(":id/email")
	updateUserEmail(
		@CurrentUser() user: User,
		@Param("id") id: string,
		@Body() dto: UpdateUserEmailDto
	) {
		if (user.id !== id && user.role !== Role.admin) {
			throw new ForbiddenException("Only admins can update another user");
		}
		return this.usersService.updateEmail(id, dto.email);
	}

	@Patch("me/password")
	updatePassword(
		@CurrentUser() user: User,
		@Body() dto: UpdateUserPasswordDto
	) {
		return this.usersService.updatePassword(user.id, dto);
	}

	@Get("me/vehicles")
	getVehiclesByUser(@CurrentUser() user: User) {
		return this.usersService.getVehicles(user.id);
	}

	@Get(":id/vehicles")
	getVehiclesForUser(@CurrentUser() user: User, @Param("id") id: string) {
		this.assertSelfOrAdmin(user, id);
		return this.usersService.getVehicles(id);
	}

	@Get("me/vehicles/:vehicleId")
	getVehicleByUser(
		@CurrentUser() user: User,
		@Param("vehicleId", new ParseUUIDPipe({ version: "all" })) vehicleId: string
	) {
		return this.usersService.getVehicleByUser(vehicleId, user.id);
	}

	@Get(":id/vehicles/:vehicleId")
	getVehicleForUser(
		@CurrentUser() user: User,
		@Param("id") id: string,
		@Param("vehicleId", new ParseUUIDPipe({ version: "all" })) vehicleId: string
	) {
		this.assertSelfOrAdmin(user, id);
		return this.usersService.getVehicleByUser(vehicleId, id);
	}

	@Post("me/vehicles")
	createVehicle(@CurrentUser() user: User, @Body() dto: CreateVehicleDto) {
		return this.usersService.createVehicleForUser(user.id, dto);
	}

	@Post(":id/vehicles")
	createVehicleForUser(
		@CurrentUser() user: User,
		@Param("id") id: string,
		@Body() dto: CreateVehicleDto
	) {
		this.assertSelfOrAdmin(user, id);
		return this.usersService.createVehicleForUser(id, dto);
	}

	@Patch("me/vehicles/:vehicleId")
	updateVehicle(
		@CurrentUser() user: User,
		@Param("vehicleId", new ParseUUIDPipe({ version: "all" }))
		vehicleId: string,
		@Body() dto: UpdateVehicleDto
	) {
		return this.usersService.updateVehicleForUser(user.id, vehicleId, dto);
	}

	@Patch(":id/vehicles/:vehicleId")
	updateVehicleForUser(
		@CurrentUser() user: User,
		@Param("id") id: string,
		@Param("vehicleId", new ParseUUIDPipe({ version: "all" }))
		vehicleId: string,
		@Body() dto: UpdateVehicleDto
	) {
		this.assertSelfOrAdmin(user, id);
		return this.usersService.updateVehicleForUser(id, vehicleId, dto);
	}

	@Delete("me/vehicles/:vehicleId")
	removeVehicle(
		@CurrentUser() user: User,
		@Param("vehicleId", new ParseUUIDPipe({ version: "all" })) vehicleId: string
	) {
		return this.usersService.removeVehicleForUser(user.id, vehicleId);
	}

	@Get("me")
	getMe(@CurrentUser() user: User) {
		return this.usersService.findOne(user.id);
	}

	@Get(":id")
	findOne(@Param("id") id: string) {
		return this.usersService.findOne(id);
	}

	@Patch(":id/role")
	@UseGuards(RolesGuard)
	@Roles(Role.admin)
	updateUser(
		@CurrentUser() user: User,
		@Param("id") id: string,
		@Body() dto: UpdateUserRoleDto
	) {
		if (user.id === id) {
			throw new ForbiddenException("You cannot change your own role");
		}
		return this.usersService.updateUserRole(id, dto);
	}

	@Delete(":id")
	@UseGuards(RolesGuard)
	@Roles(Role.admin)
	remove(@CurrentUser() user: User, @Param("id") id: string) {
		if (user.id === id) {
			throw new ForbiddenException("You cannot delete your own account");
		}
		return this.usersService.remove(id);
	}

	private assertSelfOrAdmin(user: User, targetId: string) {
		if (user.id !== targetId && user.role !== Role.admin) {
			throw new ForbiddenException(
				"Only admins can manage another user's vehicles"
			);
		}
	}
}
