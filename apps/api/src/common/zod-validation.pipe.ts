/**
 * @file apps/api/src/common/zod-validation.pipe.ts
 * @description NestJS validation pipe powered by shared @quant-ai/validation Zod schemas.
 */

import {
  BadRequestException,
  Injectable,
  type ArgumentMetadata,
  type PipeTransform,
} from "@nestjs/common";
import type { ZodSchema } from "zod";

/** Validates HTTP request bodies against a Zod schema. */
@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    if (metadata.type !== "body") {
      return value;
    }
    const parsed = this.schema.safeParse(value);
    if (!parsed.success) {
      throw new BadRequestException({
        message: "Validation failed",
        issues: parsed.error.flatten(),
      });
    }
    return parsed.data;
  }
}
