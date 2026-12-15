import {Body, Controller, Get, Inject, Patch, Post} from '@nestjs/common';
import type {
  CitizenIncidentType,
  CitizenProfile,
  CitizenUrgency,
} from '../../src/citizen-portal/types/citizen';
import {CitizenPortalService} from './citizen-portal.service';

@Controller('api/citizen')
export class CitizenPortalController {
  constructor(
    @Inject(CitizenPortalService)
    private readonly citizenService: CitizenPortalService,
  ) {}

  @Get('snapshot')
  getSnapshot() {
    return this.citizenService.getSnapshot();
  }

  @Post('reports')
  createReport(
    @Body()
    body: {
      type: CitizenIncidentType;
      urgency: CitizenUrgency;
      district: string;
      landmark: string;
      description: string;
      photoName?: string;
    },
  ) {
    return this.citizenService.createReport(body);
  }

  @Patch('notifications/read-all')
  markAllRead() {
    return this.citizenService.markAllNotificationsRead();
  }

  @Patch('profile')
  updateProfile(@Body() body: Partial<CitizenProfile>) {
    return this.citizenService.updateProfile(body);
  }
}
