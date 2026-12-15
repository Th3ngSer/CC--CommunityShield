import {Body, Controller, Get, Inject, Param, Patch, Post} from '@nestjs/common';
import type {
  AdminIncident,
  AdminIncidentStatus,
  AdminNotificationItem,
  AdminPriority,
  AdminResponseTeam,
  AdminSettings,
} from '../../src/admin-portal/types/admin';
import {AdminPortalService} from './admin-portal.service';

@Controller('api/admin')
export class AdminPortalController {
  constructor(
    @Inject(AdminPortalService)
    private readonly adminService: AdminPortalService,
  ) {}

  @Get('snapshot')
  getSnapshot() {
    return this.adminService.getSnapshot();
  }

  @Post('incidents')
  createIncident(
    @Body()
    body: {
      title: string;
      type: AdminIncident['type'];
      province: string;
      location: string;
      severity: AdminPriority;
      assignedTeam?: string;
    },
  ) {
    return this.adminService.createIncident(body);
  }

  @Patch('incidents/:id')
  updateIncident(
    @Param('id') id: string,
    @Body() body: {status?: AdminIncidentStatus; assignedTeam?: string},
  ) {
    return this.adminService.updateIncident(id, body);
  }

  @Post('teams')
  createTeam(
    @Body()
    body: {
      name: string;
      baseProvince: string;
      leader: string;
      members: number;
      specialty: string;
      vehicle: string;
    },
  ) {
    return this.adminService.createTeam(body);
  }

  @Patch('teams/:id')
  updateTeamStatus(
    @Param('id') id: string,
    @Body() body: {status: AdminResponseTeam['status']},
  ) {
    return this.adminService.updateTeamStatus(id, body.status);
  }

  @Post('notifications')
  createNotification(
    @Body()
    body: {
      title: string;
      summary: string;
      type: AdminNotificationItem['type'];
      recipient: string;
      priority: AdminPriority;
    },
  ) {
    return this.adminService.createNotification(body);
  }

  @Patch('notifications/read-all')
  markAllNotificationsRead() {
    return this.adminService.markAllNotificationsRead();
  }

  @Patch('settings')
  updateSettings(@Body() body: Partial<AdminSettings>) {
    return this.adminService.updateSettings(body);
  }
}
