import {
	AuthenticationGuard,
	EmailVerificationService,
	Public,
	SignInService,
} from "@nestjs/authentication";
import {
	Body,
	Controller,
	HttpCode,
	Post,
	UnauthorizedException,
	UseGuards,
} from "@nestjs/common";
import { CredentialsService } from "./credentials.service.js";
import { SignInDto, SignUpDto } from "./dto/auth.dto.js";
import { signInSchema, signUpSchema } from "./auth.schemas.js";
import { Roles } from "../common/decorators/roles.decorator.js";
import { RolesGuard } from "../common/guards/roles.guard.js";
import { Role } from "../generated/prisma/client.js";

@Controller("auth")
export class AuthController {
	constructor(
		private readonly credentialsService: CredentialsService,
		private readonly signInService: SignInService,
		private readonly emailVerificationService: EmailVerificationService
	) {}
	@Post("sign-up")
	@UseGuards(AuthenticationGuard, RolesGuard)
	@Roles(Role.admin)
	async signUp(@Body({ schema: signUpSchema }) body: SignUpDto) {
		const user = await this.credentialsService.register(
			body.email,
			body.password
		);
		await this.emailVerificationService.send(user);
		return user;
	}

	@Post("sign-in")
	@Public()
	@HttpCode(200)
	async signIn(@Body({ schema: signInSchema }) body: SignInDto) {
		const user = await this.credentialsService.verify(
			body.email,
			body.password
		);
		if (!user) {
			throw new UnauthorizedException("Invalid credentials");
		}
		await this.signInService.signIn(user.id, {
			method: "password",
		});
		return { ok: true };
	}

	@Post("sign-out")
	@Public()
	@HttpCode(200)
	async signOut() {
		await this.signInService.signOut();
		return { ok: true };
	}
}
