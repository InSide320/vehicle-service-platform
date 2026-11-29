import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable, UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "../decorators/roles.decorator.js";
import { Role } from "../../generated/prisma/client.js";
import { User } from "../../users/user.js";

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		const roles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		if (!roles?.length) return true;

		const request = context.switchToHttp().getRequest();
		const user = request.user as User | undefined | null;

		if(!user) {
			throw new UnauthorizedException();
		}

		if (!roles.includes(user.role)) {
			throw new ForbiddenException("User does not have required roles");
		}

		return true;
	}
}
