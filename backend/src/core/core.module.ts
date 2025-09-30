import { Module, Global } from '@nestjs/common';

// Core cross-cutting providers can be registered here if needed
@Global()
@Module({
  providers: [],
  exports: [],
})
export class CoreModule {}

