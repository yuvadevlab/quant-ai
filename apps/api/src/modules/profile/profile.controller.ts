/**
 * @file apps/api/src/modules/profile/profile.controller.ts
 * @description HTTP controller exposing GET/PATCH /api/v1/profile/preferences.
 */

import { Body, Controller, Get, Headers, Patch } from "@nestjs/common";
import type { ProfilePreferencesPayload } from "./profile.repository";
import { ProfileService } from "./profile.service";

@Controller("profile")
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get("preferences")
  getPreferences(@Headers("authorization") authorization?: string) {
    return this.profileService.getPreferences(authorization);
  }

  @Patch("preferences")
  updatePreferences(
    @Headers("authorization") authorization: string | undefined,
    @Body() body: ProfilePreferencesPayload,
  ) {
    return this.profileService.updatePreferences(authorization, body);
  }
}
