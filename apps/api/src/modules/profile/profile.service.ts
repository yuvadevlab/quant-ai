/**
 * @file apps/api/src/modules/profile/profile.service.ts
 * @description Service resolving authenticated Portal user and reading/saving PostgreSQL preferences.
 */

import { Injectable, UnauthorizedException } from "@nestjs/common";
import { AuthService } from "../auth/auth.service";
import {
  ProfileRepository,
  type ProfilePreferencesPayload,
} from "./profile.repository";

@Injectable()
export class ProfileService {
  constructor(
    private readonly authService: AuthService,
    private readonly repository: ProfileRepository,
  ) {}

  async getPreferences(authorization?: string) {
    const claims = this.authService.decodeBearerClaims(authorization);
    if (!claims.authenticated || !claims.user) {
      throw new UnauthorizedException("Valid Portal Bearer token required");
    }
    const user = await this.repository.ensureUser({
      portalSub: claims.user.id || claims.user.email,
      email: claims.user.email,
      name: claims.user.name,
      role: claims.user.role,
    });
    return this.repository.getPreferences(user.id);
  }

  async updatePreferences(
    authorization: string | undefined,
    payload: ProfilePreferencesPayload,
  ) {
    const claims = this.authService.decodeBearerClaims(authorization);
    if (!claims.authenticated || !claims.user) {
      throw new UnauthorizedException("Valid Portal Bearer token required");
    }
    const user = await this.repository.ensureUser({
      portalSub: claims.user.id || claims.user.email,
      email: claims.user.email,
      name: claims.user.name,
      role: claims.user.role,
    });
    return this.repository.upsertPreferences(user.id, payload);
  }
}
