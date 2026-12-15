import {Module} from '@nestjs/common';
import {ResponderPortalController} from './responder-portal.controller';
import {ResponderPortalService} from './responder-portal.service';

@Module({
  controllers: [ResponderPortalController],
  providers: [ResponderPortalService],
  exports: [ResponderPortalService],
})
export class ResponderPortalModule {}
