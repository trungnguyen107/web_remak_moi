import { Module } from '@nestjs/common';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';
import { ErpModule } from '../erp/erp.module';

@Module({
  imports: [ErpModule],
  controllers: [ContactController],
  providers: [ContactService],
})
export class ContactModule {}
