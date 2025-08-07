import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiAgentController } from './controllers/ai-agent.controller';
import { AiAgentService } from './services/ai-agent.service';
import { OpenaiService } from './services/openai.service';
import { AiAgentGateway } from './gateways/ai-agent.gateway';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
  ],
  controllers: [AiAgentController],
  providers: [
    AiAgentService,
    OpenaiService,
    AiAgentGateway,
  ],
  exports: [
    AiAgentService,
    OpenaiService,
  ],
})
export class AiAgentsModule {}