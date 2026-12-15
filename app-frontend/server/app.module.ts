import {Module} from '@nestjs/common';
import {AdminPortalModule} from './admin-portal/admin-portal.module';
import {CitizenPortalModule} from './citizen-portal/citizen-portal.module';
import {ResponderPortalModule} from './responder-portal/responder-portal.module';

@Module({
  imports: [ResponderPortalModule, AdminPortalModule, CitizenPortalModule],
})
export class AppModule {}
