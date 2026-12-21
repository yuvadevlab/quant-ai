/**
 * @file apps/api/src/modules/auth/auth.controller.ts
 * @description HTTP endpoints exposing Portal SSO login URL and current session profile.
 */

import { Controller, Get, Headers } from "@nestjs/common";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get("sso-url")
  getSsoUrl() {
    return this.authService.getSsoInfo();
  }

  @Get("me")
  getMe(@Headers("authorization") authorization?: string) {
    return this.authService.decodeBearerClaims(authorization);
  }
}
