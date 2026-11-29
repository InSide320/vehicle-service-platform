import "dotenv/config";
import { randomUUID } from "node:crypto";
import { PasswordHasher } from "@nestjs/authentication";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { Role } from "../src/generated/prisma/enums.js";

const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim()
	.normalize("NFC")
	.toLowerCase();
const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

async function main() {
	if (!email && !password) {
		console.info(
			"Bootstrap admin skipped: admin credentials are not configured."
		);
		return;
	}
	if (!email || !password) {
		throw new Error(
			"Set both BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD, or leave both unset."
		);
	}
	if (password.length < 12 || password.length > 128) {
		throw new Error("BOOTSTRAP_ADMIN_PASSWORD must be 12–128 characters long.");
	}
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		throw new Error("BOOTSTRAP_ADMIN_EMAIL must be a valid email address.");
	}

	const databaseUrl = process.env.DATABASE_URL;
	if (!databaseUrl) {
		throw new Error("DATABASE_URL must be set to seed the bootstrap admin.");
	}

	const prisma = new PrismaClient({
		adapter: new PrismaPg({ connectionString: databaseUrl }),
	});
	try {
		if ((await prisma.user.count()) > 0) {
			console.info("Bootstrap admin skipped: the user database is not empty.");
			return;
		}

		const passwordHash = await new PasswordHasher().hash(password);
		const result = await prisma.$transaction(async (tx) => {
			// Ensure only one application instance bootstraps the first account.
			await tx.$executeRaw`DO $bootstrap$ BEGIN PERFORM pg_advisory_xact_lock(731942817263); END $bootstrap$;`;
			if ((await tx.user.count()) > 0) {
				return false;
			}

			await tx.user.create({
				data: {
					id: randomUUID(),
					email,
					passwordHash,
					role: Role.admin,
					emailVerified: true,
					updatedAt: null,
				},
			});
			return true;
		});

		console.info(
			result
				? `Bootstrap admin created: ${email}`
				: "Bootstrap admin skipped: the user database is not empty."
		);
	} finally {
		await prisma.$disconnect();
	}
}

main().catch((error: unknown) => {
	console.error("Bootstrap admin failed.", error);
	process.exitCode = 1;
});
