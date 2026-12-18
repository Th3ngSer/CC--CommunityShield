import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { HealthResponse } from '@communityshield/contracts';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Return the public API liveness status' })
  @ApiOkResponse({
    schema: {
      example: {
        status: 'ok',
        service: 'communityshield-api',
        timestamp: '2026-01-01T00:00:00.000Z',
      },
    },
  })
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      service: 'communityshield-api',
      timestamp: new Date().toISOString(),
    };
  }
}
