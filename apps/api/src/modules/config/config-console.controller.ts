/**
 * @file apps/api/src/modules/config/config-console.controller.ts
 * @description HTTP controller for versioned runtime configuration namespaces.
 */

import { Body, Controller, Get, Param, Post, UsePipes } from "@nestjs/common";
import { ConfigNamespace } from "@quant-ai/shared-types";
import {
  createConfigVersionSchema,
  type CreateConfigVersionInput,
} from "@quant-ai/validation";
import { ZodValidationPipe } from "../../common/zod-validation.pipe.js";
import { ConfigConsoleService } from "./config-console.service.js";

@Controller("config")
export class ConfigConsoleController {
  constructor(private readonly configService: ConfigConsoleService) {}

  @Get()
  listNamespaces() {
    return this.configService.listNamespaces();
  }

  @Get(":namespace")
  getNamespace(@Param("namespace") namespace: ConfigNamespace) {
    return this.configService.getNamespace(namespace);
  }

  @Post(":namespace/versions")
  @UsePipes(new ZodValidationPipe(createConfigVersionSchema))
  createVersion(@Body() body: CreateConfigVersionInput) {
    return this.configService.draftVersion(body);
  }
}
