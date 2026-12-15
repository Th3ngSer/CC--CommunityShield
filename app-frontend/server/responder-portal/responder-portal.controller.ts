import {Body, Controller, Get, Inject, Param, Patch, Post} from '@nestjs/common';
import type {
  IncidentStatus,
  NotificationPreferences,
  OperationalStage,
  TeamAvailability,
} from '../../src/responder-portal/types/responder';
import {ResponderPortalService} from './responder-portal.service';

@Controller('api')
export class ResponderPortalController {
  constructor(
    @Inject(ResponderPortalService)
    private readonly portalService: ResponderPortalService,
  ) {}

  @Get('portal')
  getPortalSnapshot() {
    return this.portalService.getSnapshot();
  }

  @Get('incidents')
  getIncidents() {
    return this.portalService.getIncidents();
  }

  @Patch('incidents/:id/status')
  updateIncidentStatus(
    @Param('id') id: string,
    @Body()
    body: {
      status?: IncidentStatus;
      stage?: OperationalStage;
      fieldNotes?: string;
    },
  ) {
    return this.portalService.updateIncidentStatus(id, body);
  }

  @Patch('incidents/:id/checklists/:checklistId')
  toggleChecklist(
    @Param('id') id: string,
    @Param('checklistId') checklistId: string,
  ) {
    return this.portalService.toggleChecklist(id, checklistId);
  }

  @Post('reports')
  createReport(
    @Body()
    body: {
      incidentId: string;
      finalStatus: string;
      peopleEvacuated: number;
      medicalCasesAssisted: number;
      damagedInfrastructure: number;
      summary: string;
      followUpNotes: string;
      photoName?: string;
    },
  ) {
    return this.portalService.createReport(body);
  }

  @Patch('notifications/:id/read')
  markNotificationRead(@Param('id') id: string) {
    return this.portalService.markNotificationRead(id);
  }

  @Patch('notifications/read-all')
  markAllNotificationsRead() {
    return this.portalService.markAllNotificationsRead();
  }

  @Patch('notifications/preferences')
  updatePreferences(@Body() body: Partial<NotificationPreferences>) {
    return this.portalService.updateNotificationPreferences(body);
  }

  @Patch('team/availability')
  updateTeamAvailability(@Body() body: {availability: TeamAvailability}) {
    return this.portalService.updateTeamAvailability(body.availability);
  }
}
