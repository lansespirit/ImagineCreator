import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AIAgentController } from './controllers/ai-agent.controller';
import { AIAgentService } from './services/ai-agent.service';
import { OpenAIService } from './services/openai.service';
import { AIAgentGateway } from './gateways/ai-agent.gateway';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
  ],
  controllers: [AppController, AIAgentController],
  providers: [AppService, AIAgentService, OpenAIService, AIAgentGateway],
})
export class AppModule {}
